import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getProducts } from '@/features/products/get-products';
import { ProductCard } from '@/components/ProductCard';
import { Product } from '@/types/database';
import { SITE } from '@/config/site';
import { isFertilizer, isPot } from '@/config/catalog';

function isPotProduct(p: Product): boolean {
  if (isPot(p.categories?.slug)) return true;
  const catName = p.categories?.name?.toLowerCase() ?? '';
  const tags = (p.tags ?? []).map((t) => t.toLowerCase());
  return (
    catName.includes('gamla') ||
    catName.includes('pot') ||
    catName.includes('planter') ||
    tags.some((t) => t === 'pot' || t === 'gamla' || t === 'planter')
  );
}

function isFertilizerProduct(p: Product): boolean {
  if (isFertilizer(p.categories?.slug)) return true;
  const catName = p.categories?.name?.toLowerCase() ?? '';
  const tags = (p.tags ?? []).map((t) => t.toLowerCase());
  return (
    catName.includes('fertilizer') ||
    catName.includes('soil') ||
    catName.includes('nutrition') ||
    tags.some((t) => t === 'fertilizer' || t === 'soil-nutrition')
  );
}

export async function HomeCatalogSections() {
  const products = await getProducts();
  const potProducts = products.filter(isPotProduct);
  const fertilizerProducts = products.filter((p) => !isPotProduct(p) && isFertilizerProduct(p));
  const plantProducts = products.filter((p) => !isPotProduct(p) && !isFertilizerProduct(p));

  const featuredPlants = plantProducts.filter((p) => p.is_featured);
  const bestSellers = (featuredPlants.length > 0 ? featuredPlants : plantProducts).slice(0, 4);
  const bestSellerIds = new Set(bestSellers.map((p) => p.id));
  const otherPlants = plantProducts.filter((p) => !bestSellerIds.has(p.id));
  const plantCategoryShowcase = (otherPlants.length > 0 ? otherPlants : plantProducts).slice(0, 8);

  const baseUrl = SITE.url.replace(/\/$/, '');
  const bestSellersListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Best Selling Plants in ${SITE.city}`,
    itemListElement: bestSellers.map((p, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${baseUrl}/products/${p.slug}`,
      name: p.name,
    })),
  };

  return (
    <>
      {bestSellers.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(bestSellersListJsonLd) }}
        />
      )}

      {/* Best Sellers Botanical Grid (Plants only) */}
      {bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-5 sm:mb-8 gap-3">
            <div>
              <span className="eyebrow block mb-1 sm:mb-2">
                Popular Plants in {SITE.city}
              </span>
              <h2 className="text-2xl sm:text-4xl font-medium font-heading text-forest-950">
                Best Sellers
              </h2>
            </div>
            <Link
              href="/shop?type=plants"
              className="text-xs font-bold text-forest-800 hover:text-forest-600 flex items-center gap-1 group whitespace-nowrap shrink-0"
            >
              View All Plants <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Plants Category Showcase */}
      {plantCategoryShowcase.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-5 sm:mb-8 gap-3">
            <div>
              <span className="eyebrow block mb-1 sm:mb-2">
                Fresh Nursery Grown
              </span>
              <h2 className="text-2xl sm:text-4xl font-medium font-heading text-forest-950">
                Plants
              </h2>
            </div>
            <Link
              href="/shop?type=plants"
              className="text-xs font-bold text-forest-800 hover:text-forest-600 flex items-center gap-1 group whitespace-nowrap shrink-0"
            >
              View All <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {plantCategoryShowcase.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Pots & Gamlas Showcase */}
      {potProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-5 sm:mb-8 gap-3">
            <div>
              <span className="eyebrow block mb-1 sm:mb-2">
                Handcrafted Terracotta &amp; Ceramic
              </span>
              <h2 className="text-2xl sm:text-4xl font-medium font-heading text-forest-950">
                Pots &amp; Gamlas
              </h2>
            </div>
            <Link
              href="/shop?type=pots"
              className="text-xs font-bold text-forest-800 hover:text-forest-600 flex items-center gap-1 group whitespace-nowrap shrink-0"
            >
              View All <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {potProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Organic Fertilizers & Soil Showcase */}
      {fertilizerProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-5 sm:mb-8 gap-3">
            <div>
              <span className="eyebrow block mb-1 sm:mb-2">
                100% Organic Plant Nutrition
              </span>
              <h2 className="text-2xl sm:text-4xl font-medium font-heading text-forest-950">
                Fertilizers &amp; Soil
              </h2>
            </div>
            <Link
              href="/shop?type=fertilizers"
              className="text-xs font-bold text-forest-800 hover:text-forest-600 flex items-center gap-1 group whitespace-nowrap shrink-0"
            >
              View All <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {fertilizerProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function HomeCatalogSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse" aria-hidden="true">
      <div className="flex items-end justify-between mb-5 sm:mb-8">
        <div>
          <div className="h-3 w-28 bg-forest-900/15 rounded mb-2" />
          <div className="h-8 w-44 bg-forest-900/20 rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="bg-white rounded-2xl sm:rounded-3xl border border-forest-800/10 p-3 sm:p-5 space-y-3"
          >
            <div className="aspect-[4/5] rounded-xl bg-cream-100" />
            <div className="h-4 w-3/4 bg-forest-900/15 rounded" />
            <div className="h-6 w-1/3 bg-forest-900/15 rounded" />
          </div>
        ))}
      </div>
    </section>
  );
}
