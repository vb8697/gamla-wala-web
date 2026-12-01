'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Package,
  RefreshCw,
  CheckCircle2,
  Clock,
  Truck,
  Sprout,
  Banknote,
  MapPin,
  Phone,
  XCircle,
  AlertCircle,
  ShoppingBag,
} from 'lucide-react';
import { CustomerOrder, fetchUserOrders } from '@/lib/api/botanical-api';
import { formatPaise, OrderStatus } from '@/types/database';
import { SITE, whatsappLink } from '@/config/site';

const STATUS_STEPS: Array<{ key: OrderStatus; label: string }> = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'processing', label: 'Packing Fresh' },
  { key: 'shipped', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

function getStatusBadge(status: OrderStatus) {
  switch (status) {
    case 'delivered':
      return {
        label: 'Delivered',
        classes: 'bg-sage-100 text-forest-900 border-sage-300',
        icon: CheckCircle2,
      };
    case 'shipped':
      return {
        label: 'Out for Delivery',
        classes: 'bg-sky-50 text-sky-900 border-sky-200',
        icon: Truck,
      };
    case 'processing':
      return {
        label: 'Packing at Nursery',
        classes: 'bg-amber-50 text-amber-900 border-amber-200',
        icon: Sprout,
      };
    case 'confirmed':
      return {
        label: 'Confirmed',
        classes: 'bg-sage-50 text-sage-800 border-sage-200',
        icon: CheckCircle2,
      };
    case 'cancelled':
    case 'refunded':
      return {
        label: status === 'cancelled' ? 'Cancelled' : 'Refunded',
        classes: 'bg-terracotta-50 text-terracotta-800 border-terracotta-200',
        icon: XCircle,
      };
    default:
      return {
        label: 'Pending Confirmation',
        classes: 'bg-cream-100 text-forest-900 border-forest-800/15',
        icon: Clock,
      };
  }
}

export function OrderHistoryList({
  userId,
  isDemo = false,
  onLoaded,
}: {
  userId: string;
  isDemo?: boolean;
  onLoaded?: (count: number) => void;
}) {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const loadOrders = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const res = await fetchUserOrders(userId, isDemo);
      setOrders(res.orders);
      setFetchError(res.error || null);
      if (onLoaded) onLoaded(res.orders.length);

      setLoading(false);
      setRefreshing(false);
    },
    [userId, isDemo, onLoaded]
  );

  useEffect(() => {
    loadOrders(false);
  }, [loadOrders]);

  if (loading) {
    return (
      <div className="py-16 text-center text-forest-800/60 text-xs">
        <div className="w-6 h-6 rounded-full border-2 border-forest-800 border-t-transparent animate-spin mx-auto mb-2" />
        Loading your orders &amp; live status...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-heading font-medium text-forest-950">
            Your Orders ({orders.length})
          </h2>
          <p className="text-xs text-forest-900/65 mt-0.5">
            Track nursery packing &amp; doorstep delivery in {SITE.city}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadOrders(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-forest-800/15 bg-white hover:bg-cream-100 text-xs font-semibold text-forest-900 transition-colors disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh Status'}</span>
        </button>
      </div>

      {fetchError && orders.length === 0 && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Showing cached local orders ({fetchError}).</span>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-forest-800/10 p-10 sm:p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-cream-100 flex items-center justify-center mx-auto text-forest-800/40">
            <Package className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="font-heading font-medium text-lg text-forest-950">
              No Orders Yet
            </h3>
            <p className="text-xs text-forest-900/60 max-w-sm mx-auto">
              Once you place an order, its live status from our {SITE.city} nursery to your doorstep will appear right here.
            </p>
          </div>
          <Link
            href="/shop"
            className="btn-primary py-2.5 px-6 text-xs inline-flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Shop Fresh Plants</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const badge = getStatusBadge(order.status);
            const StatusIcon = badge.icon;
            const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === order.status);
            const isCancelledOrRefunded =
              order.status === 'cancelled' || order.status === 'refunded';

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl sm:rounded-3xl border border-forest-800/15 shadow-sm p-4 sm:p-6 space-y-4"
              >
                {/* Top Order Header */}
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-forest-800/10 pb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-sm sm:text-base text-forest-950">
                        #{order.order_number}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badge.classes}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        <span>{badge.label}</span>
                      </span>
                    </div>
                    <p className="text-xs text-forest-800/65 mt-1">
                      Placed on{' '}
                      {new Date(order.created_at).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="text-base sm:text-lg font-heading font-bold text-forest-950">
                      {formatPaise(order.total_paise)}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest-800/80">
                      <Banknote className="w-3.5 h-3.5 text-sage-600" />
                      {order.payment_status === 'paid'
                        ? 'Paid at Doorstep'
                        : 'Cash on Delivery (Doorstep)'}
                    </span>
                  </div>
                </div>

                {/* Live Progress Tracker */}
                {!isCancelledOrRefunded && (
                  <div className="py-1">
                    <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                      {STATUS_STEPS.map((step, idx) => {
                        const completed = currentStepIndex >= idx;
                        const active = currentStepIndex === idx;
                        return (
                          <div key={step.key} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full transition-colors ${
                                completed ? 'bg-forest-800' : 'bg-cream-200'
                              }`}
                            />
                            <p
                              className={`text-[10px] sm:text-xs leading-tight ${
                                active
                                  ? 'font-bold text-forest-950'
                                  : completed
                                    ? 'font-semibold text-forest-800/80'
                                    : 'text-forest-800/45'
                              }`}
                            >
                              {step.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Order Items */}
                {order.order_items && order.order_items.length > 0 && (
                  <div className="bg-cream-50 rounded-2xl p-3 sm:p-4 space-y-2 border border-forest-800/5">
                    {order.order_items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs sm:text-sm"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-forest-950">
                            {item.quantity} × {item.product_name}
                          </span>
                          <span className="text-forest-800/65 text-xs ml-1.5">
                            ({item.variant_name})
                          </span>
                        </div>
                        <span className="font-semibold text-forest-900 shrink-0">
                          {formatPaise(item.line_total_paise)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Address & Quick Support */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 text-xs text-forest-800/75">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
                    <span>
                      <strong>{order.shipping_address?.recipient_name}</strong> ·{' '}
                      {order.shipping_address?.line1}, {order.shipping_address?.city}{' '}
                      {order.shipping_address?.postal_code}
                    </span>
                  </div>

                  <a
                    href={whatsappLink(
                      `Hi ${SITE.name}! Please share an update on my order #${order.order_number}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-forest-800 hover:text-forest-950 font-semibold underline shrink-0"
                  >
                    <Phone className="w-3.5 h-3.5 text-sage-600" />
                    <span>Ask on WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
