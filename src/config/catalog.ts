/**
 * Plants, pots, and fertilizers are separate product groups.
 * Every category slug maps to one ProductType.
 */
export type ProductType = 'plants' | 'pots' | 'fertilizers';

export const CATALOG_GROUPS: Record<
  ProductType,
  { label: string; blurb: string; categories: { slug: string; label: string }[] }
> = {
  plants: {
    label: 'Plants',
    blurb: 'Healthy nursery plants, sold on their own.',
    categories: [
      { slug: 'indoor-plants', label: 'Indoor' },
      { slug: 'air-purifying', label: 'Air Purifying' },
      { slug: 'outdoor-plants', label: 'Outdoor & Balcony' },
      { slug: 'succulents', label: 'Succulents' },
    ],
  },
  pots: {
    label: 'Pots & Gamlas',
    blurb: 'Handmade terracotta and ceramic pots, sold separately.',
    categories: [{ slug: 'pots-planters', label: 'All Pots' }],
  },
  fertilizers: {
    label: 'Fertilizers & Soil',
    blurb: 'Organic compost, vermicompost, potting mix and plant boosters.',
    categories: [{ slug: 'seeds-gardening', label: 'Soil & Fertilizers' }],
  },
};

const SLUG_ALIASES: Record<string, ProductType> = {
  fertilizers: 'fertilizers',
  'flowering-plants': 'plants',
};

export function productTypeOf(categorySlug?: string | null): ProductType | null {
  if (!categorySlug) return null;
  if (SLUG_ALIASES[categorySlug]) return SLUG_ALIASES[categorySlug];
  for (const [type, g] of Object.entries(CATALOG_GROUPS)) {
    if (g.categories.some((c) => c.slug === categorySlug)) return type as ProductType;
  }
  return null;
}

export const isPot = (categorySlug?: string | null) => productTypeOf(categorySlug) === 'pots';
export const isFertilizer = (categorySlug?: string | null) => productTypeOf(categorySlug) === 'fertilizers';
