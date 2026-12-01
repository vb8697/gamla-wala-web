import React from 'react';
import type { Metadata } from 'next';
import { getProducts } from '@/features/products/get-products';
import { ProductCard } from '@/components/ProductCard';
import Link from 'next/link';
import { Leaf } from 'lucide-react';
import { SITE } from '@/config/site';
import { CATALOG_GROUPS, productTypeOf, ProductType } from '@/config/catalog';

export const revalidate = 30;

const CATEGORY_SEO: Record<string, { title: string; h1: string; description: string; keywords: string[] }> = {
  'indoor-plants': {
    title: `Buy Indoor Plants Online in ${SITE.city} | ${SITE.name}`,
    h1: 'Indoor Plants',
    description: `Shop low-light, shade-tolerant indoor plants delivered fresh in ${SITE.city}, ${SITE.state}. Snake Plant, Money Plant, Peace Lily & more.`,
    keywords: ['indoor plants', `indoor plants ${SITE.city}`, 'money plant', 'snake plant', 'bedroom plants'],
  },
  'air-purifying': {
    title: `Buy Air Purifying Plants Online in ${SITE.city} | ${SITE.name}`,
    h1: 'Air Purifying Plants',
    description: `NASA-rated air purifying houseplants for clean indoor air in ${SITE.city}. Fresh nursery delivery within 24 hours.`,
    keywords: ['air purifying plants', 'oxygen plants', 'indoor air cleaner plants', `plants ${SITE.city}`],
  },
  'outdoor-plants': {
    title: `Buy Outdoor & Balcony Plants Online in ${SITE.city} | ${SITE.name}`,
    h1: 'Outdoor & Balcony Plants',
    description: `Sun-loving flowering plants, Tulsi, Bougainvillea and hardy balcony greens delivered in ${SITE.city}.`,
    keywords: ['outdoor plants', 'balcony plants', 'flowering plants', 'tulsi plant'],
  },
  succulents: {
    title: `Buy Succulents & Cactus Plants Online in ${SITE.city} | ${SITE.name}`,
    h1: 'Hardy Succulents & Cacti',
    description: `Low-maintenance tabletop succulents & jade plants that thrive on minimal watering. Delivered in ${SITE.city}.`,
    keywords: ['succulents', 'jade plant', 'cactus', 'desk plants', 'low maintenance plants'],
  },
  'pots-planters': {
    title: `Buy Handmade Terracotta Gamlas & Ceramic Pots | ${SITE.name}`,
    h1: 'Handmade Gamlas & Pots',
    description: `Shop breathable terracotta gamlas, ceramic planters and earthen pots in ${SITE.city}, ${SITE.state}.`,
    keywords: ['gamla', 'gamala', 'terracotta gamla', 'ceramic planter', 'flower pot', `gamla shop ${SITE.city}`],
  },
  'seeds-gardening': {
    title: `Buy Organic Plant Fertilizers, Vermicompost & Potting Mix | ${SITE.name}`,
    h1: 'Fertilizers & Soil Nutrition',
    description: `Organic vermicompost, neem cake, seaweed liquid fertilizer and aerated potting mixes delivered in ${SITE.city}, ${SITE.state}.`,
    keywords: ['plant fertilizer', 'vermicompost', 'potting mix', 'neem cake', 'organic compost', `fertilizer ${SITE.city}`],
  },
  fertilizers: {
    title: `Buy Organic Plant Fertilizers, Vermicompost & Potting Mix | ${SITE.name}`,
    h1: 'Fertilizers & Soil Nutrition',
    description: `Organic vermicompost, neem cake, seaweed liquid fertilizer and aerated potting mixes delivered in ${SITE.city}, ${SITE.state}.`,
    keywords: ['plant fertilizer', 'vermicompost', 'potting mix', 'neem cake', 'organic compost', `fertilizer ${SITE.city}`],
  },
};

function parseProductType(raw?: string): ProductType | null {
  if (raw === 'plants' || raw === 'pots' || raw === 'fertilizers') return raw;
  return null;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<{ type?: string; category?: string; sort?: string; q?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const cat = params?.category;
  const type = parseProductType(params?.type) ?? productTypeOf(cat);
  const baseUrl = SITE.url.replace(/\/$/, '');

  const canonicalParams = new URLSearchParams();
  if (params?.type) canonicalParams.set('type', params.type);
  if (cat) canonicalParams.set('category', cat);
  const canonicalQs = canonicalParams.toString();
  const canonicalUrl = canonicalQs ? `${baseUrl}/shop?${canonicalQs}` : `${baseUrl}/shop`;

  const hasFilterNoise = Boolean(params?.q || params?.sort);

  if (cat && CATEGORY_SEO[cat]) {
    const seo = CATEGORY_SEO[cat];
    return {
      title: seo.title,
      description: seo.description,
      keywords: seo.keywords,
      alternates: { canonical: canonicalUrl },
      robots: hasFilterNoise ? { index: false, follow: true } : { index: true, follow: true },
      openGraph: {
        title: seo.title,
        description: seo.description,
        url: canonicalUrl,
        type: 'website',
      },
    };
  }

  if (type === 'pots') {
    const title = `Buy Terracotta Gamlas & Ceramic Pots Online in ${SITE.city} | ${SITE.name}`;
    const description = `Handcrafted earthen terracotta gamlas and glazed ceramic planters delivered in ${SITE.city}, ${SITE.state}.`;
    return {
      title,
      description,
      keywords: ['gamla', 'gamala', 'pots and planters', 'terracotta pot', `gamla ${SITE.city}`],
      alternates: { canonical: canonicalUrl },
      robots: hasFilterNoise ? { index: false, follow: true } : { index: true, follow: true },
      openGraph: { title, description, url: canonicalUrl, type: 'website' },
    };
  }

  if (type === 'fertilizers') {
    const title = `Buy Organic Plant Fertilizers & Potting Soil in ${SITE.city} | ${SITE.name}`;
    const description = `Shop vermicompost, neem cake, liquid plant boosters and organic potting mixes delivered in ${SITE.city}, ${SITE.state}.`;
    return {
      title,
      description,
      keywords: ['plant fertilizer', 'vermicompost', 'organic potting soil', 'neem cake', `plant food ${SITE.city}`],
      alternates: { canonical: canonicalUrl },
      robots: hasFilterNoise ? { index: false, follow: true } : { index: true, follow: true },
      openGraph: { title, description, url: canonicalUrl, type: 'website' },
    };
  }

  if (type === 'plants') {
    const title = `Buy Fresh Nursery Plants Online in ${SITE.city} | ${SITE.name}`;
    const description = `Order healthy indoor, air-purifying, flowering and succulent plants fresh from our ${SITE.city} nursery.`;
    return {
      title,
      description,
      keywords: ['buy plants online', 'nursery plants', `plants in ${SITE.city}`, 'indoor plants'],
      alternates: { canonical: canonicalUrl },
      robots: hasFilterNoise ? { index: false, follow: true } : { index: true, follow: true },
      openGraph: { title, description, url: canonicalUrl, type: 'website' },
    };
  }

  const title = `Shop Nursery Plants, Ceramic Pots & Terracotta Gamlas | ${SITE.name}`;
  const description = `Explore air-purifying indoor plants, flowering varieties, and handcrafted terracotta gamlas (gamala) with 24h delivery in ${SITE.city}, ${SITE.state}.`;
  return {
    title,
    description,
    keywords: ['GamlaWala', 'Gamala', 'Gamla', 'buy plants online', `plant nursery ${SITE.city}`],
    alternates: { canonical: canonicalUrl },
    robots: hasFilterNoise ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: { title, description, url: canonicalUrl, type: 'website' },
  };
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams?: Promise<{ type?: string; category?: string; sort?: string; q?: string }>;
}) {
  const params = await searchParams;
  const currentCategory = params?.category;
  const currentType: ProductType | null = parseProductType(params?.type) ?? productTypeOf(currentCategory);
  const searchQuery = params?.q?.trim().toLowerCase();
  const allProducts = await getProducts();

  let filteredProducts = allProducts;
  if (currentType) filteredProducts = filteredProducts.filter((p) => productTypeOf(p.categories?.slug) === currentType);
  if (currentCategory) filteredProducts = filteredProducts.filter((p) => p.categories?.slug === currentCategory);

  if (searchQuery) {
    filteredProducts = filteredProducts.filter((p) => {
      const name = p.name.toLowerCase();
      const bot = p.botanical_name?.toLowerCase() || '';
      const cat = p.categories?.name.toLowerCase() || '';
      const desc = p.description?.toLowerCase() || '';
      return (
        name.includes(searchQuery) ||
        bot.includes(searchQuery) ||
        cat.includes(searchQuery) ||
        desc.includes(searchQuery)
      );
    });
  }

  if (params?.sort === 'price_asc') {
    filteredProducts = [...filteredProducts].sort((a, b) => {
      const pa = a.product_variants?.[0]?.price_paise ?? 0;
      const pb = b.product_variants?.[0]?.price_paise ?? 0;
      return pa - pb;
    });
  } else if (params?.sort === 'price_desc') {
    filteredProducts = [...filteredProducts].sort((a, b) => {
      const pa = a.product_variants?.[0]?.price_paise ?? 0;
      const pb = b.product_variants?.[0]?.price_paise ?? 0;
      return pb - pa;
    });
  }

  const subCategories = currentType ? CATALOG_GROUPS[currentType]?.categories || [] : [];

  const sorts = [
    { label: 'Popular', value: '' },
    { label: 'Price: Low to High', value: 'price_asc' },
    { label: 'Price: High to Low', value: 'price_desc' },
  ];

  const sortHref = (val: string) => {
    const q = new URLSearchParams();
    if (params?.type) q.set('type', params.type);
    if (currentCategory) q.set('category', currentCategory);
    if (params?.q) q.set('q', params.q);
    if (val) q.set('sort', val);
    const qs = q.toString();
    return qs ? `/shop?${qs}` : '/shop';
  };

  const baseUrl = SITE.url.replace(/\/$/, '');
  const headingTitle =
    (currentCategory && CATEGORY_SEO[currentCategory]?.h1) ||
    (currentType === 'pots'
      ? 'Pots & Gamlas'
      : currentType === 'fertilizers'
      ? 'Fertilizers & Soil'
      : currentType === 'plants'
      ? 'Nursery Plants'
      : 'Plants, Pots & Fertilizers');

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: headingTitle,
    url: `${baseUrl}/shop`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: filteredProducts.length,
      itemListElement: filteredProducts.slice(0, 24).map((p, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${baseUrl}/products/${p.slug}`,
        name: p.name,
      })),
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      {/* Header Banner */}
      <div className="mb-5 sm:mb-8 border-b border-forest-800/10 pb-4 sm:pb-6">
        <span className="eyebrow block mb-1.5 sm:mb-2">
          Shop · Delivered in {SITE.city}
        </span>
        <h1 className="text-2xl sm:text-3xl font-medium font-heading text-forest-950">
          {headingTitle}
        </h1>
        <p className="text-xs sm:text-sm text-forest-900/70 mt-1 max-w-xl">
          Fresh from our nursery to your door within 24 hours.
        </p>
      </div>

      {/* Plants / Pots switch */}
      <div className="flex items-center gap-2 mb-3 sm:mb-4 overflow-x-auto no-scrollbar">
        {[{ label: 'All', href: '/shop', active: !currentType }, ...(Object.keys(CATALOG_GROUPS) as ProductType[]).map((t) => ({
          label: CATALOG_GROUPS[t].label,
          href: `/shop?type=${t}`,
          active: currentType === t,
        }))].map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 ${
              t.active ? 'bg-forest-900 text-cream-50' : 'bg-white border border-forest-900/15 text-forest-900 hover:border-forest-700'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {/* Sub-categories */}
      {subCategories.length > 1 && (
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-3 mb-3 no-scrollbar">
          {[{ slug: '', label: 'All' }, ...subCategories].map((c) => {
            const active = (currentCategory || '') === c.slug;
            return (
              <Link
                key={c.slug}
                href={c.slug ? `/shop?type=${currentType}&category=${c.slug}` : `/shop?type=${currentType}`}
                className={`text-xs sm:text-sm px-3.5 sm:px-4 py-1.5 rounded-full whitespace-nowrap shrink-0 transition-all ${
                  active ? 'bg-sage-200 text-forest-950 font-semibold' : 'text-forest-900/70 hover:bg-sage-100'
                }`}
              >
                {c.label}
              </Link>
            );
          })}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-5 sm:mb-6 text-xs text-forest-900/70">
        <span>
          {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
          {searchQuery ? <> for &ldquo;{params?.q}&rdquo;</> : null}
        </span>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          <span className="hidden sm:inline">Sort:</span>
          {sorts.map((o) => (
            <Link
              key={o.value}
              href={sortHref(o.value)}
              className={`px-3 py-1.5 rounded-full border transition-colors whitespace-nowrap shrink-0 ${
                (params?.sort || '') === o.value
                  ? 'bg-forest-900 text-cream-50 border-forest-900'
                  : 'bg-white border-forest-800/15 hover:border-forest-600'
              }`}
            >
              {o.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-cream-100 flex items-center justify-center mx-auto mb-4 text-forest-800/40">
            <Leaf className="w-8 h-8" />
          </div>
          <h3 className="font-heading font-semibold text-lg text-forest-950">
            No items found
          </h3>
          <p className="text-xs text-forest-900/60 mt-1">
            Check back soon or explore our complete nursery range.
          </p>
          <Link
            href="/shop"
            className="inline-block mt-4 text-xs font-bold text-forest-800 underline"
          >
            View all items
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
