import React, { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Fraunces } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { RouteProgressBar } from '@/components/RouteProgressBar';
import { SITE } from '@/config/site';
import { CartProvider } from '@/features/cart/cart-context';
import { WishlistProvider } from '@/features/wishlist/wishlist-context';
import { AuthProvider } from '@/features/auth/auth-context';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const fraunces = Fraunces({
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-poppins', // keeps the existing font-heading token name
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1b4332',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} ${SITE.city} — Buy Plants, Gamlas & Fertilizers Online`,
    template: `%s | ${SITE.name} ${SITE.city}`,
  },
  icons: {
    icon: '/favicon.svg',
    apple: '/favicon.svg',
  },
  description: `GamlaWala ${SITE.city} (${SITE.state}) — Buy fresh indoor plants, organic fertilizers, and handmade terracotta gamlas online. Delivered to your doorstep in ${SITE.city} within 24 hours.`,
  keywords: [
    'GamlaWala',
    `GamlaWala ${SITE.city}`,
    `Gamlawala ${SITE.city}`,
    'Gamla Wala',
    `Gamla Wala ${SITE.city}`,
    'Gamlawla',
    'Gamla',
    'Gamala',
    'Har Ghar Hariyali',
    'plants',
    'buy plants online',
    'buy gamla online',
    `plants in ${SITE.city}`,
    `buy plants online ${SITE.city}`,
    `plant nursery ${SITE.city}`,
    `gamla shop ${SITE.city}`,
    `plant delivery ${SITE.city}`,
    'indoor plants',
    'air purifying plants',
    'terracotta gamla',
    'organic plant fertilizer',
    'vermicompost',
    'ceramic planter',
    'snake plant',
    'money plant',
  ],
  alternates: {
    canonical: SITE.url,
  },
  openGraph: {
    title: `${SITE.name} ${SITE.city} — Buy Plants & Gamlas Online`,
    description: `Fresh nursery plants, organic fertilizers and handmade gamlas in ${SITE.city}, ${SITE.state}. Har Ghar Hariyali.`,
    url: SITE.url,
    siteName: `${SITE.name} ${SITE.city}`,
    locale: 'en_IN',
    type: 'website',
  },
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const baseUrl = SITE.url.replace(/\/$/, '');

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    alternateName: [`${SITE.name} ${SITE.city}`, 'Gamla Wala', 'Gamlawla', 'Gamala', `${SITE.name} Nursery`],
    url: baseUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${baseUrl}/shop?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  const storeJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'GardenStore',
    name: `${SITE.name} ${SITE.city}`,
    alternateName: [SITE.name, 'Gamla Wala', 'Gamlawla', 'Gamala', `${SITE.name} Plant Nursery ${SITE.city}`],
    description: `GamlaWala ${SITE.city} — Fresh nursery plants, organic fertilizers, indoor greens and handmade terracotta gamlas delivered in ${SITE.city}, ${SITE.state}.`,
    url: baseUrl,
    logo: `${baseUrl}/favicon.svg`,
    telephone: SITE.phoneDisplay,
    priceRange: '₹99 - ₹2999',
    areaServed: {
      '@type': 'City',
      name: SITE.city,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE.city,
      addressRegion: SITE.state,
      postalCode: SITE.defaultPincode,
      addressCountry: 'IN',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
          'Sunday',
        ],
        opens: '09:00',
        closes: '20:00',
      },
    ],
  };

  return (
    <html lang="en-IN" className={`${inter.variable} ${fraunces.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(storeJsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-cream-50 font-body">
        <Suspense fallback={null}>
          <RouteProgressBar />
        </Suspense>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Header />
              <CartDrawer />
              <main className="flex-1">{children}</main>
              <Footer />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
