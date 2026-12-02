'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  Tag,
  Check,
  Clock,
  Lock,
  ChevronDown,
} from 'lucide-react';
import { useCart } from '@/features/cart/cart-context';
import { useAuth } from '@/features/auth/auth-context';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';
import { formatPaise } from '@/types/database';
import { DEFAULT_PLANT_IMAGE, resolveProductImageUrl } from '@/lib/images';

export function CartDrawer() {
  const { profile } = useAuth();
  const {
    items,
    isOpen,
    setIsOpen,
    updateQuantity,
    removeItem,
    itemCount,
    holdSecondsLeft,
    isHoldingStock,
    acquireHold,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    pricing,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [promoOpen, setPromoOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [holdingLoading, setHoldingLoading] = useState(false);

  // Prevent background page scroll while mobile sheet / drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const FREE_SHIPPING_THRESHOLD_PAISE = 49900; // ₹499.00
  const progressPercent = Math.min(
    100,
    Math.round((pricing.subtotalPaise / FREE_SHIPPING_THRESHOLD_PAISE) * 100)
  );

  const holdMinutes = Math.floor(holdSecondsLeft / 60);
  const holdSeconds = holdSecondsLeft % 60;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    if (!couponInput.trim()) return;

    const res = await applyCoupon(couponInput);
    if (!res.valid) {
      setCouponError(res.error || 'Invalid coupon');
    } else {
      setCouponInput('');
      setPromoOpen(false);
    }
  };

  const handleAcquireHold = async () => {
    setHoldingLoading(true);
    await acquireHold();
    setHoldingLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Shopping cart">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-forest-950/60 backdrop-blur-sm transition-opacity"
        onClick={() => setIsOpen(false)}
      />

      {/* Mobile bottom sheet / Desktop right slide-over */}
      <div className="fixed inset-0 flex items-end justify-center sm:items-stretch sm:justify-end pointer-events-none">
        <div className="pointer-events-auto w-full sm:max-w-md max-h-[90dvh] sm:max-h-none sm:h-[100dvh] bg-white rounded-t-3xl sm:rounded-none shadow-2xl flex flex-col overflow-hidden">
          {/* Mobile sheet drag indicator */}
          <div className="pt-2.5 pb-0.5 bg-cream-50 flex justify-center sm:hidden">
            <span className="h-1 w-10 rounded-full bg-forest-900/15" />
          </div>

          {/* Header */}
          <div className="px-4 py-3 sm:p-5 border-b border-forest-800/10 flex items-center justify-between bg-cream-50">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-forest-900 text-cream-50 flex items-center justify-center shrink-0 sm:w-9 sm:h-9">
                <ShoppingBag className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              </div>
              <div className="min-w-0">
                <h2 className="font-heading font-bold text-base sm:text-lg text-forest-950 truncate">
                  Your Cart ({itemCount})
                </h2>
                {items.length > 0 && (
                  <p className="text-[11px] text-forest-800/70 sm:hidden">
                    {pricing.isFreeShipping
                      ? 'Free local delivery unlocked'
                      : `${formatPaise(FREE_SHIPPING_THRESHOLD_PAISE - pricing.subtotalPaise)} away from free delivery`}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 text-forest-700 hover:text-forest-950 rounded-full hover:bg-cream-200 transition-colors shrink-0"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Compact Stock Hold & Free Shipping Strip */}
          {items.length > 0 && (
            <div className="bg-forest-900 text-cream-50 px-4 sm:px-5 py-2 sm:py-2.5 text-xs space-y-2 border-b border-forest-800">
              {/* Progress Bar */}
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  {pricing.isFreeShipping ? (
                    <span className="flex items-center gap-1.5 text-sage-300 font-medium">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      FREE Local Delivery unlocked!
                    </span>
                  ) : (
                    <span className="text-cream-100">
                      Add <strong>{formatPaise(FREE_SHIPPING_THRESHOLD_PAISE - pricing.subtotalPaise)}</strong> for <strong>FREE Delivery</strong>
                    </span>
                  )}

                  {isHoldingStock ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-300/20 border border-amber-300/30 px-2 py-0.5 text-[10px] font-bold text-amber-200 shrink-0">
                      <Clock className="w-3 h-3 animate-pulse" />
                      {String(holdMinutes).padStart(2, '0')}:{String(holdSeconds).padStart(2, '0')}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleAcquireHold}
                      disabled={holdingLoading}
                      className="inline-flex items-center gap-1 rounded-full bg-sage-500 hover:bg-sage-400 text-forest-950 font-bold text-[10px] px-2.5 py-0.5 transition-colors shrink-0 disabled:opacity-60"
                    >
                      <Lock className="w-2.5 h-2.5" />
                      {holdingLoading ? 'Locking...' : 'Reserve 15m'}
                    </button>
                  )}
                </div>

                {!pricing.isFreeShipping && (
                  <div className="mt-1.5 w-full bg-forest-950/80 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-sage-400 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Items List */}
          <div className="flex-1 overflow-y-auto px-4 py-2 sm:p-5 divide-y divide-forest-800/10">
            {items.length === 0 ? (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center p-6 text-forest-900/60">
                <div className="w-16 h-16 rounded-full bg-cream-100 flex items-center justify-center mb-4 text-forest-800/30">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-forest-950 mb-1">
                  Your cart is empty
                </h3>
                <p className="text-xs text-forest-800/70 max-w-xs mb-6">
                  Bring home green positivity! Explore our curated indoor air purifiers and handcrafted terracotta pots.
                </p>
                <button
                  onClick={() => setIsOpen(false)}
                  className="bg-forest-900 text-cream-50 font-semibold text-xs px-6 py-3 rounded-xl hover:bg-forest-800 transition-colors"
                >
                  Start Plant Shopping
                </button>
              </div>
            ) : (
              items.map((item) => {
                const imgSrc = resolveProductImageUrl(item.product.product_images?.[0]?.storage_path);
                const lineTotal = item.variant.price_paise * item.quantity;
                return (
                  <div key={item.id} className="py-3 sm:py-4 flex gap-3 sm:gap-3.5 items-start">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgSrc}
                      alt={item.product.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = DEFAULT_PLANT_IMAGE;
                      }}
                      className="w-[72px] h-[72px] sm:w-16 sm:h-16 rounded-2xl object-cover bg-cream-100 border border-forest-900/5 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-heading font-semibold text-sm text-forest-950 line-clamp-2 sm:truncate leading-snug">
                            {item.product.name}
                          </h4>
                          <p className="text-[11px] sm:text-xs text-forest-800/70 font-medium truncate mt-0.5">
                            {item.variant.variant_name}
                            {item.variant.pot_size ? ` · ${item.variant.pot_size}` : ''}
                          </p>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-forest-800/45 hover:text-terracotta-700 p-1.5 -mr-1.5 -mt-1 shrink-0 rounded-lg hover:bg-terracotta-50 transition-colors"
                          aria-label={`Remove ${item.product.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2.5">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm font-bold text-forest-950">
                            {formatPaise(lineTotal)}
                          </span>
                          {item.quantity > 1 && (
                            <span className="text-[10px] text-forest-800/60">
                              ({formatPaise(item.variant.price_paise)} each)
                            </span>
                          )}
                        </div>

                        <div className="inline-flex items-center border border-forest-800/20 rounded-xl overflow-hidden bg-cream-50">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            className="h-8 w-8 flex items-center justify-center hover:bg-cream-200 active:bg-cream-300 text-forest-900 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2 text-xs font-bold text-forest-950 min-w-[24px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            className="h-8 w-8 flex items-center justify-center hover:bg-cream-200 active:bg-cream-300 text-forest-900 transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Checkout Summary */}
          {items.length > 0 && (
            <div className="px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5 border-t border-forest-800/10 bg-cream-50 space-y-2.5 sm:space-y-3">
              {/* Coupon Area */}
              {appliedCoupon ? (
                <div className="flex items-center justify-between text-xs text-forest-900 bg-sage-100/70 px-3 py-2 rounded-xl border border-forest-700/15 font-medium">
                  <span className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-forest-700" />
                    <span>
                      Coupon <strong>{appliedCoupon.code}</strong> (-{formatPaise(pricing.discountPaise)})
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-[11px] text-terracotta-700 font-bold hover:underline ml-2"
                  >
                    Remove
                  </button>
                </div>
              ) : promoOpen ? (
                <form onSubmit={handleApplyCoupon} className="space-y-1">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-forest-700/50 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="HARGHAR100 or GREEN10"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="w-full text-base sm:text-xs placeholder:text-xs bg-white border border-forest-800/15 rounded-xl pl-8 pr-3 py-2 text-forest-950 focus:outline-none focus:ring-1 focus:ring-forest-800 uppercase"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-forest-800 hover:bg-forest-900 text-cream-50 text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-[11px] text-terracotta-700 font-medium">{couponError}</p>
                  )}
                </form>
              ) : (
                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setPromoOpen(true)}
                    className="inline-flex items-center gap-1.5 font-semibold text-forest-800 hover:text-forest-950"
                  >
                    <Tag className="w-3.5 h-3.5 text-terracotta-700" />
                    <span>Have a promo code?</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailsOpen((d) => !d)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-forest-800/75 hover:text-forest-950 sm:hidden"
                  >
                    <span>Price details</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${detailsOpen ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              )}

              {/* Totals Breakdown (always visible on desktop, expandable on mobile) */}
              <div className={`${detailsOpen ? 'block' : 'hidden sm:block'} space-y-1 text-xs text-forest-900/80 pt-1`}>
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-forest-950">{formatPaise(pricing.subtotalPaise)}</span>
                </div>
                {pricing.discountPaise > 0 && (
                  <div className="flex justify-between text-terracotta-700 font-medium">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>-{formatPaise(pricing.discountPaise)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>5% Botanical GST</span>
                  <span>{formatPaise(pricing.taxPaise)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Transit-Safe Shipping</span>
                  <span>
                    {pricing.isFreeShipping ? (
                      <strong className="text-forest-700">FREE</strong>
                    ) : (
                      formatPaise(pricing.shippingPaise)
                    )}
                  </span>
                </div>
              </div>

              {/* Sticky Total + Primary CTA */}
              <div className="flex items-center justify-between pt-2 border-t border-forest-800/10">
                <div>
                  <span className="block text-[11px] text-forest-800/70 font-medium">Total (incl. GST)</span>
                  <span className="text-lg font-bold text-forest-950 font-heading">{formatPaise(pricing.totalPaise)}</span>
                </div>
                <span className="text-[11px] font-semibold text-forest-800 bg-sage-100 px-2.5 py-1 rounded-full">
                  {pricing.isFreeShipping ? 'Free Delivery' : `+${formatPaise(pricing.shippingPaise)} shipping`}
                </span>
              </div>

              <Link
                href="/cart"
                onClick={() => setIsOpen(false)}
                className="w-full bg-forest-900 hover:bg-forest-800 active:scale-[0.99] text-cream-50 font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg text-sm"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {/* Express Google Sign-in */}
              {!profile ? (
                <div className="pt-0.5">
                  <GoogleSignInButton
                    variant="full"
                    redirectPath="/cart"
                    onSuccess={() => setIsOpen(false)}
                  />
                </div>
              ) : (
                <div className="text-center">
                  <span className="text-[11px] text-forest-800/75 font-medium">
                    Signed in as <strong className="text-forest-950">{profile.fullName}</strong>
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
