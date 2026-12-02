'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { formatPaise } from '@/types/database';
import { useToast } from '@/components/admin/ui/Toast';

export interface OrderNotification {
  id: string;
  orderNumber: string;
  status: string;
  totalPaise: number;
  city: string;
  createdAt: string;
  unread: boolean;
}

interface OrderNotificationsContextValue {
  activeOrderCount: number | null;
  notifications: OrderNotification[];
  unreadCount: number;
  lastOrderEventAt: number;
  browserPermission: NotificationPermission | 'unsupported';
  refreshOrders: () => Promise<void>;
  markAllRead: () => void;
  enableBrowserNotifications: () => Promise<void>;
}

const OrderNotificationsContext = createContext<OrderNotificationsContextValue>({
  activeOrderCount: null,
  notifications: [],
  unreadCount: 0,
  lastOrderEventAt: 0,
  browserPermission: 'unsupported',
  refreshOrders: async () => {},
  markAllRead: () => {},
  enableBrowserNotifications: async () => {},
});

export const useOrderNotifications = () => useContext(OrderNotificationsContext);

const OPEN_STATUSES = new Set(['pending', 'confirmed', 'processing']);
const READ_AT_KEY = 'gw_admin_orders_read_at';

function playOrderChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [587.33, 880]; // D5 -> A5 gentle chime
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.001, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.38);
    });
    setTimeout(() => ctx.close().catch(() => {}), 900);
  } catch {
    // Ignore autoplay restrictions before user interaction
  }
}

function cityFromAddress(addr: any): string {
  if (!addr || typeof addr !== 'object') return '';
  return addr.city || addr.state || '';
}

export function OrderNotificationsProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast();
  const [orders, setOrders] = useState<
    Array<{
      id: string;
      order_number: string;
      status: string;
      total_paise: number;
      shipping_address: any;
      created_at: string;
    }>
  >([]);
  const [loaded, setLoaded] = useState(false);
  const [readAt, setReadAt] = useState<string>('');
  const [lastOrderEventAt, setLastOrderEventAt] = useState(0);
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission | 'unsupported'>('unsupported');

  const knownIdsRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(READ_AT_KEY);
      if (saved) setReadAt(saved);
      else {
        const nowIso = new Date().toISOString();
        localStorage.setItem(READ_AT_KEY, nowIso);
        setReadAt(nowIso);
      }
    } catch {
      // Ignore storage errors
    }
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setBrowserPermission(Notification.permission);
    }
  }, []);

  const announceNewOrder = useCallback(
    (o: { id: string; order_number: string; total_paise: number; shipping_address?: any }) => {
      const city = cityFromAddress(o.shipping_address);
      const amount = formatPaise(o.total_paise ?? 0);
      toast(`New order ${o.order_number} · ${amount}${city ? ` (${city})` : ''}`, 'info');
      playOrderChime();

      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(`New GamlaWala Order ${o.order_number}`, {
            body: `Amount: ${amount}${city ? ` · ${city}` : ''}`,
            tag: `order-${o.id}`,
          });
        } catch {
          // Ignore notification constructor issues
        }
      }
    },
    [toast]
  );

  const refreshOrders = useCallback(async () => {
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('orders')
        .select('id,order_number,status,total_paise,shipping_address,created_at')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error || !data) return;

      if (initializedRef.current) {
        const newlyArrived = data.filter((o) => !knownIdsRef.current.has(o.id));
        if (newlyArrived.length > 0) {
          newlyArrived.forEach((o) => announceNewOrder(o));
          setLastOrderEventAt(Date.now());
        }
      } else {
        initializedRef.current = true;
      }

      knownIdsRef.current = new Set(data.map((o) => o.id));
      setOrders(data);
      setLoaded(true);
    } catch {
      // Keep previous state on transient network failure
    }
  }, [announceNewOrder]);

  useEffect(() => {
    refreshOrders();

    const supabase = createClient();
    const channel = supabase
      .channel('admin-orders-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.eventType === 'INSERT' && payload.new) {
            const row = payload.new as any;
            if (!knownIdsRef.current.has(row.id)) {
              knownIdsRef.current.add(row.id);
              announceNewOrder(row);
            }
          }
          setLastOrderEventAt(Date.now());
          refreshOrders();
        }
      )
      .subscribe();

    // Poll every 15s + on tab focus as a fallback if Supabase Realtime isn't enabled on orders
    const timer = setInterval(refreshOrders, 15000);
    const onFocus = () => refreshOrders();
    window.addEventListener('focus', onFocus);

    const { data: authSub } = supabase.auth.onAuthStateChange(() => {
      refreshOrders();
    });

    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      authSub.subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, [refreshOrders, announceNewOrder]);

  const markAllRead = useCallback(() => {
    const nowIso = new Date().toISOString();
    setReadAt(nowIso);
    try {
      localStorage.setItem(READ_AT_KEY, nowIso);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const enableBrowserNotifications = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setBrowserPermission(perm);
  }, []);

  const activeOrderCount = useMemo(() => {
    if (!loaded) return null;
    return orders.filter((o) => OPEN_STATUSES.has(o.status)).length;
  }, [loaded, orders]);

  const notifications = useMemo<OrderNotification[]>(() => {
    return orders.slice(0, 8).map((o) => ({
      id: o.id,
      orderNumber: o.order_number,
      status: o.status,
      totalPaise: o.total_paise ?? 0,
      city: cityFromAddress(o.shipping_address),
      createdAt: o.created_at,
      unread: readAt ? new Date(o.created_at).getTime() > new Date(readAt).getTime() : false,
    }));
  }, [orders, readAt]);

  const unreadCount = useMemo(() => notifications.filter((n) => n.unread).length, [notifications]);

  const value = useMemo(
    () => ({
      activeOrderCount,
      notifications,
      unreadCount,
      lastOrderEventAt,
      browserPermission,
      refreshOrders,
      markAllRead,
      enableBrowserNotifications,
    }),
    [
      activeOrderCount,
      notifications,
      unreadCount,
      lastOrderEventAt,
      browserPermission,
      refreshOrders,
      markAllRead,
      enableBrowserNotifications,
    ]
  );

  return <OrderNotificationsContext.Provider value={value}>{children}</OrderNotificationsContext.Provider>;
}
