import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getProducts } from '@/features/products/get-products';
import { ProductCard } from '@/components/ProductCard';
import { SITE } from '@/config/site';
import { productTypeOf } from '@/config/catalog';

export async function HomeCatalogSections() {
  const products = await getProducts();
  const fertilizerProducts = products.filter(
    (p) => productTypeOf(p.categories?.slug) === 'fertilizers'
  );
  const nonFertilizerProducts = products.filter(
    (p) => productTypeOf(p.categories?.slug) !== 'fertilizers'
  );
  const bestSellers = (
    nonFertilizerProducts.length > 0 ? nonFertilizerProducts : products
  ).slice(0, 6);

  const baseUrl = SITE.url.replace(/\/$/, '');
  const bestSellersListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Best Selling Plants & Gamlas in ${SITE.city}`,
    itemListElement: bestSellers.map((p, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${baseUrl}/products/${p.slug}`,
      name: p.name,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(bestSellersListJsonLd) }}
      />

      {/* Best Sellers Botanical Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-5 sm:mb-8 gap-3">
          <div>
            <span className="eyebrow block mb-1 sm:mb-2">
              Popular in {SITE.city}
            </span>
            <h2 className="text-2xl sm:text-4xl font-medium font-heading text-forest-950">
              Best Sellers
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-bold text-forest-800 hover:text-forest-600 flex items-center gap-1 group whitespace-nowrap shrink-0"
          >
            View Catalog <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-8">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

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

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-8">
            {fertilizerProducts.slice(0, 6).map((product) => (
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
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-8">
        {[1, 2, 3, 4, 5, 6].map((n) => (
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
