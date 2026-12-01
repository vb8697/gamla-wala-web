import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductBySlug, getProducts } from '@/features/products/get-products';
import { productTypeOf } from '@/config/catalog';
import { ProductDetailClient } from './product-detail-client';
import { SITE } from '@/config/site';

export const revalidate = 30;

function toShareableImageUrl(rawUrl?: string | null): string {
  const baseUrl = SITE.url.replace(/\/$/, '');
  if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
    return rawUrl;
  }
  return `${baseUrl}/opengraph-image`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: `Product Not Found | ${SITE.name}`,
    };
  }

  const primaryVariant = product.product_variants?.[0];
  const price = primaryVariant ? (primaryVariant.price_paise / 100).toFixed(0) : '';
  const priceText = price ? `at ₹${price}` : '';
  const rawImg =
    product.product_images?.find((img) => img.is_primary)?.storage_path ||
    product.product_images?.[0]?.storage_path;
  const shareImage = toShareableImageUrl(rawImg);
  const botanicalInfo = product.botanical_name ? `(${product.botanical_name})` : '';

  const title = `Buy ${product.name} ${botanicalInfo} Online in ${SITE.city} ${priceText} | ${SITE.name}`;
  const description =
    product.description?.slice(0, 160) ||
    `Order fresh ${product.name} with 24h doorstep delivery in ${SITE.city}, ${SITE.state}. Nursery plants, potting mix, and handmade terracotta gamlas from ${SITE.name}.`;

  const productUrl = `${SITE.url.replace(/\/$/, '')}/products/${product.slug}`;

  return {
    title,
    description,
    keywords: [
      product.name,
      ...(product.botanical_name ? [product.botanical_name] : []),
      product.categories?.name || 'Plants',
      `buy ${product.name} ${SITE.city}`,
      'GamlaWala',
      'Gamla',
      'Gamala',
      'plants online',
    ],
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      title,
      description,
      url: productUrl,
      type: 'website',
      images: [
        {
          url: shareImage,
          width: 1200,
          height: 630,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [shareImage],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allProducts = await getProducts();
  const product =
    allProducts.find((p) => p.slug === slug) ?? (await getProductBySlug(slug));

  if (!product) {
    notFound();
  }

  // Plants and pots are separate products: suggest pots on a plant page.
  const pairedPots =
    productTypeOf(product.categories?.slug) === 'plants'
      ? allProducts
          .filter((p) => productTypeOf(p.categories?.slug) === 'pots')
          .slice(0, 3)
      : [];

  const primaryVariant = product.product_variants?.[0];
  const rawImg =
    product.product_images?.find((img) => img.is_primary)?.storage_path ||
    product.product_images?.[0]?.storage_path;
  const shareImage = toShareableImageUrl(rawImg);
  const baseUrl = SITE.url.replace(/\/$/, '');
  const productUrl = `${baseUrl}/products/${product.slug}`;

  // Schema.org Product Structured Data (JSON-LD) for Google Rich Snippets
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: [shareImage],
    description:
      product.description ||
      `Fresh ${product.name} from ${SITE.name} nursery in ${SITE.city}, ${SITE.state}.`,
    category: product.categories?.name || 'Plants & Planters',
    sku: primaryVariant?.sku || product.slug,
    brand: {
      '@type': 'Brand',
      name: SITE.name,
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'INR',
      price: primaryVariant ? (primaryVariant.price_paise / 100).toString() : '0',
      priceValidUntil: '2027-12-31',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: SITE.name,
      },
    },
    ...(product.rating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.review_count || 1,
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Shop', item: `${baseUrl}/shop` },
      ...(product.categories?.slug
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: product.categories.name,
              item: `${baseUrl}/shop?category=${product.categories.slug}`,
            },
          ]
        : []),
      {
        '@type': 'ListItem',
        position: product.categories?.slug ? 4 : 3,
        name: product.name,
        item: productUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductDetailClient product={product} pairedPots={pairedPots} />
    </>
  );
}
