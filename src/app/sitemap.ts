import { MetadataRoute } from 'next';
import { SITE } from '@/config/site';
import { getProducts } from '@/features/products/get-products';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE.url.replace(/\/$/, '');
  const products = await getProducts();

  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: product.updated_at ? new Date(product.updated_at) : new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/shop`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/plant-care`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  const categoryPaths = [
    '/shop?type=plants',
    '/shop?type=pots',
    '/shop?type=fertilizers',
    '/shop?category=indoor-plants',
    '/shop?category=air-purifying',
    '/shop?category=outdoor-plants',
    '/shop?category=succulents',
    '/shop?category=pots-planters',
    '/shop?category=seeds-gardening',
  ];

  const categoryEntries: MetadataRoute.Sitemap = categoryPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [...staticEntries, ...categoryEntries, ...productEntries];
}

