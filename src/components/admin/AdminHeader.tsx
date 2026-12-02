'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, ChevronDown, Container, ExternalLink, FlaskConical, LogOut, Menu, Plus, Search, ShoppingBag, Sprout } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { formatPaise } from '@/types/database';
import { useOrderNotifications } from '@/components/admin/OrderNotificationsProvider';
import { GoogleSignInButton } from './AdminGoogleSignInButton';
import type { User } from '@supabase/supabase-js';

function useOutside(ref: React.RefObject<HTMLElement | null>, cb: () => void) {
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && cb();
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [ref, cb]);
}

function relativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function AdminHeader({ onMenu }: { onMenu: () => void }) {
  const [user, setUser] = useState<User | null>(null);
  const [menu, setMenu] = useState<'user' | 'add' | 'bell' | null>(null);
  const { notifications, unreadCount, markAllRead, browserPermission, enableBrowserNotifications } = useOrderNotifications();
  const wrap = useRef<HTMLDivElement>(null);
  useOutside(wrap, () => setMenu(null));

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await createClient().auth.signOut();
    setUser(null);
    setMenu(null);
  };

  const avatar = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const name = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0] || 'Admin';
  const toggle = (m: 'user' | 'add' | 'bell') => setMenu((c) => (c === m ? null : m));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur-xl">
      <div className="flex h-[68px] items-center gap-3 px-4 sm:px-6 lg:px-9">
        <button className="icon-btn lg:hidden" onClick={onMenu} aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative hidden max-w-md flex-1 sm:block">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input className="input !h-10 !bg-white pl-10 pr-14" placeholder="Search plants, orders, customers…" />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-line bg-canvas px-1.5 py-0.5 text-[10px] font-semibold text-ink-500">⌘K</kbd>
        </div>

        <div ref={wrap} className="ml-auto flex items-center gap-2">
          {/* Quick add */}
          <div className="relative">
            <button className="btn btn-primary !h-10" onClick={() => toggle('add')}>
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add new</span>
              <ChevronDown className="hidden h-3.5 w-3.5 opacity-70 sm:block" />
            </button>
            {menu === 'add' && (
              <div className="absolute right-0 mt-2 w-64 animate-slideUp rounded-2xl border border-line bg-white p-2 shadow-lift">
                <Link href="/admin/products/new" onClick={() => setMenu(null)} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-brand-50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><Sprout className="h-4 w-4" /></span>
                  <span><b className="block text-[13px]">Add Plant</b><span className="text-xs text-ink-500">List a new plant</span></span>
                </Link>
                <Link href="/admin/gamlas/new" onClick={() => setMenu(null)} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-gold-50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-50 text-gold-600"><Container className="h-4 w-4" /></span>
                  <span><b className="block text-[13px]">Add Gamla / Pot</b><span className="text-xs text-ink-500">List a new planter</span></span>
                </Link>
                <Link href="/admin/fertilizers/new" onClick={() => setMenu(null)} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-brand-50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><FlaskConical className="h-4 w-4" /></span>
                  <span><b className="block text-[13px]">Add Fertilizer / Soil</b><span className="text-xs text-ink-500">Compost, booster or mix</span></span>
                </Link>
              </div>
            )}
          </div>

          <Link href="/" className="btn btn-secondary !h-10 hidden md:inline-flex">
            Live store <ExternalLink className="h-3.5 w-3.5 text-ink-400" />
          </Link>

          {/* Notifications */}
          <div className="relative">
            <button
              className="icon-btn relative border border-line bg-white"
              onClick={() => {
                const opening = menu !== 'bell';
                toggle('bell');
                if (opening && unreadCount > 0) {
                  // Keep unread highlight visible while open, or user can click Mark read
                }
              }}
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {menu === 'bell' && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 animate-slideUp rounded-2xl border border-line bg-white p-2 shadow-lift">
                <div className="flex items-center justify-between border-b border-line px-3 py-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Order Alerts</p>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-700 hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" /> Mark read
                    </button>
                  )}
                </div>

                {browserPermission === 'default' && (
                  <button
                    type="button"
                    onClick={enableBrowserNotifications}
                    className="mx-1 mt-1.5 flex w-[calc(100%-0.5rem)] items-center justify-between rounded-xl bg-brand-50 px-3 py-2 text-left text-xs font-semibold text-brand-800 hover:bg-brand-100"
                  >
                    <span>Enable desktop alerts for new orders</span>
                    <span className="rounded-md bg-brand-700 px-2 py-0.5 text-[10px] text-white">Allow</span>
                  </button>
                )}

                <div className="mt-1 max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center py-8 text-center text-ink-400">
                      <ShoppingBag className="mb-2 h-5 w-5 opacity-60" />
                      <p className="text-xs font-medium">No orders yet</p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <Link
                        key={n.id}
                        href="/admin/orders"
                        onClick={() => {
                          markAllRead();
                          setMenu(null);
                        }}
                        className={`flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-canvas ${n.unread ? 'bg-brand-50/50' : ''}`}
                      >
                        <span
                          className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${
                            n.status === 'pending'
                              ? 'bg-amber-500'
                              : n.status === 'cancelled'
                              ? 'bg-rose-500'
                              : 'bg-brand-500'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-[13px] font-semibold text-ink-900">
                              Order {n.orderNumber}
                            </p>
                            <span className="text-[11px] font-bold text-brand-800">{formatPaise(n.totalPaise)}</span>
                          </div>
                          <p className="text-[11.5px] text-ink-500">
                            <span className="capitalize">{n.status}</span>
                            {n.city ? ` · ${n.city}` : ''} · {relativeTime(n.createdAt)}
                          </p>
                        </div>
                      </Link>
                    ))
                  )}
                </div>

                <Link
                  href="/admin/orders"
                  onClick={() => setMenu(null)}
                  className="mt-1 block rounded-xl border-t border-line py-2 text-center text-xs font-semibold text-brand-700 hover:bg-canvas"
                >
                  View all orders →
                </Link>
              </div>
            )}
          </div>

          {/* User */}
          <div className="relative">
            {user ? (
              <>
                <button onClick={() => toggle('user')} className="flex items-center gap-2 rounded-xl border border-line bg-white p-1 pr-2.5 transition-colors hover:border-ink-300">
                  {avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatar} alt={name} className="h-8 w-8 rounded-lg object-cover" />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-800 text-xs font-bold text-white">{name[0]?.toUpperCase()}</span>
                  )}
                  <span className="hidden max-w-[110px] truncate text-[13px] font-semibold md:block">{name}</span>
                  <ChevronDown className="hidden h-3.5 w-3.5 text-ink-400 md:block" />
                </button>
                {menu === 'user' && (
                  <div className="absolute right-0 mt-2 w-60 animate-slideUp rounded-2xl border border-line bg-white p-2 shadow-lift">
                    <div className="border-b border-line px-3 pb-2.5 pt-2">
                      <p className="truncate text-[13px] font-semibold">{name}</p>
                      <p className="truncate text-xs text-ink-500">{user.email}</p>
                    </div>
                    <Link href="/admin/settings" onClick={() => setMenu(null)} className="mt-1 block rounded-xl px-3 py-2 text-[13px] font-medium hover:bg-canvas">Settings</Link>
                    <button onClick={signOut} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-semibold text-rose-600 hover:bg-rose-50">
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <GoogleSignInButton variant="compact" label="Sign in" />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
