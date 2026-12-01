import React from 'react';
import Link from 'next/link';
import { getProducts } from '@/features/products/get-products';
import { ProductCard } from '@/components/ProductCard';
import { Leaf, ShieldCheck, ArrowRight, Sun, Droplet, Sprout, MapPin, Truck, Wallet, PackageCheck } from 'lucide-react';
import { SITE, PRIMARY_AREA } from '@/config/site';
import { productTypeOf } from '@/config/catalog';
import {
  IndoorPlantsIcon,
  OutdoorPlantsIcon,
  PotsPlantersIcon,
  SeedsGardeningIcon,
} from '@/components/brand/CategoryIcons';

export const revalidate = 30;

export default async function HomePage() {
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

  const categories = [
    {
      name: 'Indoor Air Purifiers',
      slug: 'indoor-plants',
      image: 'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=600&q=80',
      description: 'Shade-tolerant greens for desks & bedrooms',
    },
    {
      name: 'Handmade Gamlas',
      slug: 'pots-planters',
      image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=600&q=80',
      description: 'Raw earthen terracotta & ceramic pots',
    },
    {
      name: 'Flowering & Balcony',
      slug: 'outdoor-plants',
      image: 'https://images.unsplash.com/photo-1598880940371-c756e015fea1?auto=format&fit=crop&w=600&q=80',
      description: 'Sun-loving blooms, Tulsi & Bougainvillea',
    },
    {
      name: 'Hardy Succulents',
      slug: 'succulents',
      image: 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=600&q=80',
      description: 'Thrive on minimal water & neglect',
    },
  ];

  const faqs = [
    { q: `Which areas of ${SITE.city} do you deliver plants & gamlas to?`, a: `GamlaWala delivers live indoor plants, outdoor plants, and terracotta gamlas across ${SITE.city}. Enter your PIN code on any product page to confirm.` },
    { q: 'How fast is plant & gamla delivery?', a: `${PRIMARY_AREA.deliveryLabel}. Orders placed before 4 PM are usually delivered the next morning.` },
    { q: 'Can I pay cash on delivery?', a: 'Yes! We offer Cash on Delivery (Pay at Doorstep) when your healthy plant or gamla reaches you.' },
    { q: 'What if my plant arrives damaged?', a: 'Send us a photo within 7 days and GamlaWala will replace it free of charge.' },
    { q: 'I am new to plants. What should I buy?', a: 'Start with a Snake Plant or Money Plant in a breathable terracotta gamla. They are hard to kill and need very little light.' },
  ];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(bestSellersListJsonLd) }}
      />
      <div className="space-y-12 sm:space-y-20 md:space-y-28 pb-16 sm:pb-24">
      {/* Hero */}
      <section className="relative overflow-hidden bg-cream-100">
        <div className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full bg-sage-200/50 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 md:py-24 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-4 sm:space-y-7 text-center lg:text-left">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 eyebrow">
                <MapPin className="w-3.5 h-3.5" /> Now delivering in {SITE.city}, {SITE.state}
              </span>
              <h1 className="text-4xl sm:text-6xl xl:text-7xl font-medium leading-[1.06] text-forest-950">
                Living green,
                <br />
                <em className="font-normal text-forest-700">delivered fresh.</em>
              </h1>
              <p className="text-sm sm:text-lg text-forest-900/70 max-w-md mx-auto lg:mx-0 leading-relaxed">
                Hand-picked indoor plants, organic fertilizers, and handmade terracotta gamlas from {SITE.name} {SITE.city}, delivered fresh within 24 hours.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                <Link href="/shop" className="btn-primary w-full sm:w-auto group">
                  Shop plants
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              <ul className="flex flex-wrap justify-center lg:justify-start gap-x-4 sm:gap-x-6 gap-y-2 pt-2 sm:pt-4 text-xs sm:text-sm text-forest-900/70">
                <li className="flex items-center gap-1.5 sm:gap-2"><Truck className="w-4 h-4 text-forest-700" /> 24h delivery</li>
                <li className="flex items-center gap-1.5 sm:gap-2"><Wallet className="w-4 h-4 text-forest-700" /> Cash on delivery</li>
                <li className="flex items-center gap-1.5 sm:gap-2"><ShieldCheck className="w-4 h-4 text-forest-700" /> 7-day guarantee</li>
              </ul>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="relative max-w-xs sm:max-w-md mx-auto lg:max-w-none lg:ml-auto lg:w-[88%]">
                <div className="aspect-[4/5] rounded-t-[999px] rounded-b-3xl overflow-hidden bg-sage-100 shadow-2xl shadow-forest-900/15">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=1200&q=85"
                    alt="Lush Monstera Deliciosa in a terracotta gamla"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute left-3 sm:-left-8 bottom-4 sm:bottom-10 bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl p-3 sm:p-4 flex items-center gap-2.5 sm:gap-3 border border-forest-900/5">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-sage-100 flex items-center justify-center shrink-0">
                    <Sprout className="w-4 h-4 sm:w-5 sm:h-5 text-forest-700" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-heading font-medium text-forest-950 leading-tight">Monstera Deliciosa</p>
                    <p className="text-[11px] sm:text-xs text-forest-900/60">Comes in a handmade gamla</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Botanical Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-5 sm:mb-8 gap-3">
          <div>
            <span className="eyebrow block mb-1 sm:mb-2">
              Curated Collections
            </span>
            <h2 className="text-2xl sm:text-4xl font-medium font-heading text-forest-950">
              Plants, pots &amp; plant food
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-bold text-forest-800 hover:text-forest-600 flex items-center gap-1 group whitespace-nowrap shrink-0"
          >
            Browse all <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group relative rounded-2xl sm:rounded-[28px] overflow-hidden bg-white shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 flex flex-col aspect-[3/4]"
            >
              <div className="relative flex-1 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 text-cream-50">
                  <h3 className="font-heading font-bold text-sm sm:text-lg leading-tight mb-0.5 sm:mb-1 group-hover:text-sage-300 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-cream-200/80 line-clamp-1">{cat.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Fertilizers & Soil Banner */}
        <Link
          href="/shop?type=fertilizers"
          className="mt-4 sm:mt-6 group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl sm:rounded-3xl bg-white border border-forest-900/10 p-4 sm:p-6 shadow-sm hover:shadow-xl hover:border-forest-700/30 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-sage-100 text-forest-800 flex items-center justify-center shrink-0">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-terracotta-600 block">
                100% Organic Plant Nutrition
              </span>
              <h3 className="font-heading font-bold text-base sm:text-xl text-forest-950 group-hover:text-forest-700 transition-colors">
                Fertilizers, Vermicompost &amp; Potting Soil
              </h3>
              <p className="text-xs sm:text-sm text-forest-900/70">
                Boost root growth &amp; blooms with vermicompost, neem cake, seaweed liquid &amp; aerated potting mixes.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-forest-900 text-cream-50 px-4 py-2.5 rounded-full shrink-0 group-hover:bg-forest-800 transition-colors">
            Shop Fertilizers <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </span>
        </Link>
      </section>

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

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-6 sm:mb-10">
          <span className="eyebrow block mb-1.5 sm:mb-2">Simple &amp; local</span>
          <h2 className="text-2xl sm:text-4xl font-medium font-heading text-forest-950">How ordering works</h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[
            { icon: Sprout, title: 'Pick your plants', text: 'Browse the shop and add your favourites to the cart.' },
            { icon: PackageCheck, title: 'We pack it fresh', text: 'Each plant is checked and packed carefully at our nursery.' },
            { icon: Truck, title: `Delivered in ${SITE.city}`, text: PRIMARY_AREA.deliveryLabel + '. Free local delivery.' },
            { icon: Wallet, title: 'Pay at doorstep', text: 'Cash on delivery when your plants arrive.' },
          ].map((step, i) => (
            <div key={step.title} className="bg-white rounded-2xl sm:rounded-3xl border border-forest-900/5 shadow-sm p-4 sm:p-7 relative">
              <span className="absolute top-3 right-3.5 sm:top-4 sm:right-5 text-xl sm:text-3xl font-heading font-medium text-forest-800/10">{i + 1}</span>
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-sage-100 text-forest-800 flex items-center justify-center mb-3 sm:mb-4">
                <step.icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h3 className="font-heading font-bold text-sm sm:text-base text-forest-950 mb-1">{step.title}</h3>
              <p className="text-xs sm:text-sm text-forest-900/70 leading-relaxed">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* GamlaWala Nursery Assurance */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-forest-900 text-cream-50 rounded-3xl sm:rounded-[32px] p-6 sm:p-14 lg:p-20 relative overflow-hidden shadow-2xl">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-forest-800/40 blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center relative z-10">
            <div className="lg:col-span-8 space-y-4 sm:space-y-6">
              <span className="text-xs font-bold uppercase tracking-widest text-sage-400">
                The GamlaWala Difference
              </span>
              <h2 className="text-2xl sm:text-4xl font-medium font-heading text-white">
                Why {SITE.city} Chooses GamlaWala
              </h2>
              <p className="text-sm sm:text-base text-cream-200/80 leading-relaxed">
                We are local, so your plant travels hours, not days. No long courier journeys and no transit shock. Every plant is potted in a healthy organic soil mix and delivered by us, and if anything arrives unhealthy within 7 days we replace it.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 sm:pt-2">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-forest-800 flex items-center justify-center text-sage-400 flex-shrink-0">
                    <Sun className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-white">Acclimatized Plants</h4>
                    <p className="text-xs text-cream-200/60">Chosen for Haryana heat, winters and home lighting</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-forest-800 flex items-center justify-center text-sage-400 flex-shrink-0">
                    <Droplet className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-white">Ready-to-Place</h4>
                    <p className="text-xs text-cream-200/60">Arrives potted, watered and ready to place</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 sm:pt-4">
                <Link
                  href="/shop"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-cream-50 hover:bg-cream-100 text-forest-950 font-bold px-6 py-3.5 rounded-xl text-xs transition-colors shadow-md"
                >
                  Shop Nursery Plants <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 flex items-center justify-center">
              <div className="w-full sm:w-auto p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-forest-950/60 border border-forest-800/80 backdrop-blur-md shadow-2xl flex flex-col items-center text-center gap-2.5 sm:gap-3">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-forest-800 flex items-center justify-center text-sage-300">
                  <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8" />
                </div>
                <span className="text-sm font-semibold text-sage-300">7-Day Plant Guarantee</span>
                <p className="text-xs text-cream-200/60 max-w-[220px]">
                  Message us a photo within 7 days and we&apos;ll replace plants that arrive unhealthy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <h2 className="text-2xl sm:text-4xl font-medium font-heading text-forest-950 text-center mb-6 sm:mb-8">Common questions</h2>
        <div className="space-y-3">
          {faqs.map((item) => (
            <details key={item.q} className="group bg-white rounded-2xl sm:rounded-3xl border border-forest-900/5 shadow-sm px-4 sm:px-5 py-3.5 sm:py-4 open:shadow-md">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-heading font-semibold text-sm text-forest-950">
                {item.q}
                <span className="text-forest-700 transition-transform group-open:rotate-45 text-xl leading-none shrink-0">+</span>
              </summary>
              <p className="mt-2.5 text-xs sm:text-sm text-forest-900/70 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
      </div>
    </>
  );
}
