import { MetadataRoute } from 'next';
import { SITE } from '@/config/site';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE.url.replace(/\/$/, '');

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/cart',
          '/orders',
          '/profile',
          '/profile/*',
          '/auth/*',
          '/api/*',
          '/login',
          '/todos',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

