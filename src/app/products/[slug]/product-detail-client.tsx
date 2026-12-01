'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Product, formatPaise } from '@/types/database';
import { useCart } from '@/features/cart/cart-context';
import { useWishlist } from '@/features/wishlist/wishlist-context';
import {
  Sun,
  Droplet,
  ShieldCheck,
  Truck,
  Heart,
  ShoppingBag,
  Check,
  ChevronRight,
  ChevronLeft,
  Sprout,
  ZoomIn,
} from 'lucide-react';

import { PincodeChecker } from '@/components/PincodeChecker';
import { ImageLightboxModal } from '@/components/ImageLightboxModal';
import { SITE } from '@/config/site';
import { productTypeOf } from '@/config/catalog';
import { resolveProductImageUrl, DEFAULT_PLANT_IMAGE } from '@/lib/images';

export function ProductDetailClient({ product, pairedPots = [] }: { product: Product; pairedPots?: Product[] }) {
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const saved = isInWishlist(product.id);
  const variants = product.product_variants || [];
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const galleryImages = useMemo(() => {
    const sorted = (product.product_images || []).slice().sort((a, b) => {
      if (a.is_primary && !b.is_primary) return -1;
      if (!a.is_primary && b.is_primary) return 1;
      return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    });
    if (sorted.length === 0) {
      return [{ url: DEFAULT_PLANT_IMAGE, alt: product.name }];
    }
    return sorted.map((img) => ({
      url: resolveProductImageUrl(img.storage_path),
      alt: img.alt_text || product.name,
    }));
  }, [product.product_images, product.name]);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});

  const activeVariant = variants[selectedVariantIndex] || {
    id: 'default',
    variant_name: 'Standard Pot',
    price_paise: 29900,
    compare_at_price_paise: 39900,
  };

  const activeImageSrc = brokenImages[activeImageIndex]
    ? DEFAULT_PLANT_IMAGE
    : galleryImages[activeImageIndex]?.url || DEFAULT_PLANT_IMAGE;

  const isPlant = productTypeOf(product.categories?.slug) === 'plants';
  const isFertilizer = productTypeOf(product.categories?.slug) === 'fertilizers';
  const careMeta = (product.care_instructions || {}) as Record<string, any>;

  const handleAddToCart = () => {
    addItem(product, activeVariant, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 md:py-12 pb-28 lg:pb-12">
      <ImageLightboxModal
        images={galleryImages}
        initialIndex={activeImageIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={product.name}
      />

      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 sm:gap-2 text-xs text-forest-800/60 mb-4 sm:mb-6 overflow-hidden whitespace-nowrap">
        <Link href="/" className="hover:text-forest-900 shrink-0">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link href="/shop" className="hover:text-forest-900 shrink-0">Shop</Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-forest-950 font-medium truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-14 items-start">
        {/* Left Image Gallery - Sticky Studio Frame */}
        <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-3 sm:space-y-4">
          <div className="group aspect-[4/5] sm:aspect-square rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-b from-[#F6F2E7] to-[#EDE7D6] border border-forest-800/10 shadow-sm p-3 sm:p-5 relative flex items-center justify-center">
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="w-full h-full flex items-center justify-center cursor-zoom-in focus:outline-none"
              aria-label={`View ${product.name} in full-screen viewer`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImageSrc}
                alt={galleryImages[activeImageIndex]?.alt || product.name}
                onError={() =>
                  setBrokenImages((prev) => ({ ...prev, [activeImageIndex]: true }))
                }
                className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl sm:rounded-2xl shadow-md group-hover:scale-[1.02] transition-transform duration-300"
              />
            </button>

            {product.is_featured && (
              <span className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-forest-900/95 backdrop-blur-md text-sage-300 text-[10px] sm:text-xs font-bold px-2.5 sm:px-3 py-1 rounded-full uppercase tracking-wider shadow-md pointer-events-none">
                ★ Best Seller
              </span>
            )}

            {/* Wishlist Toggle */}
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-pressed={saved}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 backdrop-blur-md flex items-center justify-center shadow-md hover:scale-105 transition-transform border border-forest-800/10"
            >
              <Heart className={`w-4 h-4 sm:w-4.5 sm:h-4.5 ${saved ? 'fill-terracotta-500 text-terracotta-500' : 'text-forest-800'}`} />
            </button>

            {/* Photo Counter + Expand / Zoom Trigger Pill */}
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 flex items-center justify-between pointer-events-none">
              <span className="bg-black/55 backdrop-blur-md text-white text-[10px] sm:text-[11px] font-medium px-2.5 py-1 rounded-full">
                {galleryImages.length > 1
                  ? `${activeImageIndex + 1} / ${galleryImages.length} photos`
                  : 'Actual nursery photo'}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="pointer-events-auto bg-white/95 hover:bg-white backdrop-blur-md text-forest-950 text-[11px] font-semibold px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5 transition-all hover:scale-105 border border-forest-800/10"
                aria-label="Zoom product image"
              >
                <ZoomIn className="w-3.5 h-3.5 text-forest-700" />
                <span>Tap to Zoom</span>
              </button>
            </div>

            {/* Gallery Prev / Next Arrows */}
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIndex(
                      (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                    );
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-forest-950 shadow-md flex items-center justify-center transition-all"
                  aria-label="Previous product photo"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-forest-950 shadow-md flex items-center justify-center transition-all"
                  aria-label="Next product photo"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnail Strip */}
          {galleryImages.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
              {galleryImages.map((img, idx) => {
                const thumbSrc = brokenImages[idx] ? DEFAULT_PLANT_IMAGE : img.url;
                const active = idx === activeImageIndex;
                return (
                  <button
                    key={`${img.url}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 bg-cream-100 ${
                      active
                        ? 'border-forest-900 shadow-sm scale-[1.02]'
                        : 'border-forest-800/10 opacity-70 hover:opacity-100'
                    }`}
                    aria-label={`Select photo ${idx + 1}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbSrc}
                      alt={img.alt || `${product.name} ${idx + 1}`}
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [idx]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Product Buy Section */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-xs font-bold uppercase tracking-widest text-forest-600 block">
                {product.categories?.name || 'Live Botanicals'}
              </span>
              {product.rating && (
                <span className="text-xs font-bold text-amber-900 flex items-center gap-1 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md shrink-0">
                  ★ {product.rating} <span className="text-forest-800/60 font-normal">({product.review_count || 100}+)</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-4xl font-medium font-heading text-forest-950 leading-tight">
              {product.name}
            </h1>
            {product.botanical_name && (
              <p className="text-xs sm:text-sm italic text-forest-800/70 mt-1">
                Botanical species: <strong>{product.botanical_name}</strong>
              </p>
            )}
          </div>

          {/* Price Block */}
          <div className="bg-cream-100 p-3.5 sm:p-5 rounded-2xl border border-forest-800/10 flex flex-wrap items-center gap-2.5 sm:gap-4">
            <span className="text-2xl sm:text-3xl font-medium font-heading text-forest-950">
              {formatPaise(activeVariant.price_paise)}
            </span>
            {activeVariant.compare_at_price_paise && (
              <span className="text-sm sm:text-base text-forest-900/40 line-through">
                {formatPaise(activeVariant.compare_at_price_paise)}
              </span>
            )}
            <span className="text-[11px] sm:text-xs text-sage-600 font-bold ml-auto bg-sage-100 px-2.5 py-1 rounded-md">
              Inclusive of GST
            </span>
          </div>

          {/* Description */}
          <p className="text-sm text-forest-900/80 leading-relaxed">
            {product.description}
          </p>

          {/* Variant Selector */}
          {variants.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-forest-800 block">
                {isFertilizer ? 'Choose pack' : 'Choose size'}
              </label>
              <div className="grid grid-cols-2 gap-3">
                {variants.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantIndex(idx)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      selectedVariantIndex === idx
                        ? 'border-forest-900 bg-forest-900 text-cream-50 shadow-md font-semibold'
                        : 'border-forest-800/15 bg-white text-forest-900 hover:border-forest-700'
                    }`}
                  >
                    <div className="text-xs font-bold leading-tight">{v.variant_name}</div>
                    {v.pot_size && (
                      <div className={`text-[10px] mt-0.5 ${selectedVariantIndex === idx ? 'text-sage-200' : 'text-forest-800/60'}`}>
                        Pot: {v.pot_size} {v.height_approx ? `· ${v.height_approx}` : ''}
                      </div>
                    )}
                    <div className={`text-xs mt-1.5 font-bold ${selectedVariantIndex === idx ? 'text-sage-300' : 'text-forest-800'}`}>
                      {formatPaise(v.price_paise)}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Delivery PIN Code Checker */}
          <PincodeChecker />

          {/* Quantity & Add to Cart */}
          <div className="flex items-center gap-4 pt-2">
            <div className="flex items-center border border-forest-800/20 rounded-xl overflow-hidden bg-white h-12">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 hover:bg-cream-100 text-forest-900 font-bold"
              >
                -
              </button>
              <span className="px-3 text-sm font-bold text-forest-950 min-w-[28px] text-center">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="px-3.5 hover:bg-cream-100 text-forest-900 font-bold"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              className={`flex-1 h-12 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg ${
                added
                  ? 'bg-sage-500 text-forest-950'
                  : 'bg-forest-900 hover:bg-forest-800 text-cream-50'
              }`}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" /> Added to Cart!
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 text-sage-300" /> Add to Cart
                </>
              )}
            </button>
          </div>

          {isPlant && (
            <p className="text-sm text-forest-900/70 bg-cream-100 rounded-2xl px-4 py-3">
              Delivered in a simple nursery pot. Decorative pots are sold separately.
            </p>
          )}

          {isPlant && pairedPots.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-heading font-medium text-lg text-forest-950">Add a pot (optional)</h3>
              <div className="space-y-2">
                {pairedPots.map((pot) => {
                  const v = pot.product_variants?.[0];
                  if (!v) return null;
                  return (
                    <div key={pot.id} className="flex items-center gap-3 bg-white rounded-2xl border border-forest-900/5 shadow-sm p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={resolveProductImageUrl(pot.product_images?.[0]?.storage_path)}
                        alt={pot.name}
                        className="w-14 h-14 rounded-xl object-cover bg-cream-100"
                      />
                      <Link href={`/products/${pot.slug}`} className="flex-1 min-w-0">
                        <span className="block text-sm font-medium text-forest-950 truncate">{pot.name}</span>
                        <span className="text-xs text-forest-900/60">
                          {v.variant_name} · {formatPaise(v.price_paise)}
                        </span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => addItem(pot, v, 1)}
                        className="text-xs font-semibold border border-forest-900/25 hover:bg-forest-900 hover:text-cream-50 rounded-full px-4 py-2 transition-colors"
                      >
                        Add
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Fertilizer & Soil Nutrition Card */}
          {isFertilizer && (
            <div className="bg-white rounded-3xl border border-forest-900/5 shadow-sm p-5 space-y-4">
              <h3 className="font-heading font-bold text-sm text-forest-950 flex items-center gap-2">
                <Sprout className="w-4 h-4 text-forest-700" /> Fertilizer &amp; Application Guide
              </h3>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="font-bold text-forest-950 block">Form &amp; Type</span>
                  <span className="text-forest-800/70">
                    {[careMeta.form, careMeta.fertilizerType].filter(Boolean).join(' · ') || '100% Organic Nutrition'}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-forest-950 block">Application</span>
                  <span className="text-forest-800/70">
                    {careMeta.applicationFrequency || careMeta.dosage || 'Once every 15-30 days'}
                  </span>
                </div>
                {careMeta.npkRatio && (
                  <div>
                    <span className="font-bold text-forest-950 block">Nutrients / NPK</span>
                    <span className="text-forest-800/70">{careMeta.npkRatio}</span>
                  </div>
                )}
                {careMeta.dosage && (
                  <div>
                    <span className="font-bold text-forest-950 block">Dosage</span>
                    <span className="text-forest-800/70">{careMeta.dosage}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Plant Care Details Card */}
          {isPlant && (
          <div className="bg-white rounded-3xl border border-forest-900/5 shadow-sm p-5 space-y-4">
            <h3 className="font-heading font-bold text-sm text-forest-950 flex items-center gap-2">
              <Sprout className="w-4 h-4 text-forest-700" /> Plant Care Requirements
            </h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="flex items-start gap-2.5">
                <Sun className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-forest-950 block">Sunlight</span>
                  <span className="text-forest-800/70">{product.care_instructions?.sunlight || 'Bright indirect'}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Droplet className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-forest-950 block">Watering</span>
                  <span className="text-forest-800/70">{product.care_instructions?.watering || 'When topsoil dries'}</span>
                </div>
              </div>
            </div>
          </div>
          )}

          {/* Shipping & Guarantee */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-xs text-forest-800/80 pt-2">
            <div className="flex items-center gap-2.5 bg-cream-100 p-3 rounded-xl border border-forest-800/10">
              <Truck className="w-4 h-4 text-forest-700 shrink-0" />
              <span>Delivered fresh in {SITE.city} within 24h</span>
            </div>
            <div className="flex items-center gap-2.5 bg-cream-100 p-3 rounded-xl border border-forest-800/10">
              <ShieldCheck className="w-4 h-4 text-forest-700 shrink-0" />
              <span>7-day replacement if it arrives unhealthy</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Bottom Add-to-Cart Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-forest-800/15 px-4 py-3 shadow-[0_-8px_24px_rgba(15,61,40,0.08)] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-baseline gap-1.5">
            <span className="text-lg font-heading font-bold text-forest-950">
              {formatPaise(activeVariant.price_paise * quantity)}
            </span>
            {activeVariant.compare_at_price_paise && (
              <span className="text-xs text-forest-900/40 line-through">
                {formatPaise(activeVariant.compare_at_price_paise * quantity)}
              </span>
            )}
          </div>
          <p className="text-[11px] text-forest-800/70 truncate">
            {activeVariant.variant_name} · Qty {quantity}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          className={`px-5 py-3 rounded-full font-bold text-xs flex items-center gap-2 transition-all shadow-md shrink-0 ${
            added
              ? 'bg-sage-500 text-forest-950'
              : 'bg-forest-900 hover:bg-forest-800 text-cream-50'
          }`}
        >
          {added ? (
            <>
              <Check className="w-4 h-4" /> Added!
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4 text-sage-300" /> Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
}
