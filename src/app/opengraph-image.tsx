import { ImageResponse } from 'next/og';
import { SITE } from '@/config/site';

export const alt = `${SITE.name} — ${SITE.tagline} · Plants & Handmade Gamlas`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0F3D28',
          backgroundImage: 'linear-gradient(135deg, #0F3D28 0%, #164D33 55%, #1B5E3B 100%)',
          padding: '64px 72px',
          color: '#F8F6EE',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Brand Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              backgroundColor: '#F8F6EE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
            }}
          >
            <svg width="44" height="44" viewBox="0 0 100 100" fill="none">
              <path d="M48 55 C40 42 26 30 16 26 C18 40 30 51 48 55 Z" fill="#1B5E3B" />
              <path d="M52 55 C60 42 74 30 84 26 C82 40 70 51 52 55 Z" fill="#1B5E3B" />
              <path d="M50 54 C42 38 42 18 50 8 C58 18 58 38 50 54 Z" fill="#1B5E3B" />
              <rect x="21" y="56" width="58" height="10.5" rx="5.25" fill="#D97B48" />
              <path d="M26 66.5 L31 85 C32.5 91 37 94 43 94 L57 94 C63 94 67.5 91 69 85 L74 66.5 Z" fill="#D97B48" />
            </svg>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontSize: '34px', fontWeight: 700, letterSpacing: '-0.02em' }}>
              <span style={{ color: '#F8F6EE' }}>Gamla</span>
              <span style={{ color: '#E89D70' }}>Wala</span>
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: '14px',
                letterSpacing: '0.24em',
                textTransform: 'uppercase',
                color: '#95D5B2',
                fontWeight: 600,
              }}
            >
              Har Ghar Hariyali
            </div>
          </div>
        </div>

        {/* Main Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '920px' }}>
          <div
            style={{
              display: 'flex',
              fontSize: '60px',
              fontWeight: 700,
              lineHeight: 1.1,
              color: '#F8F6EE',
            }}
          >
            Fresh Nursery Plants &amp; Handmade Terracotta Gamlas
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: '26px',
              color: '#D8EBD9',
              lineHeight: 1.4,
            }}
          >
            Indoor air purifiers, flowering greens &amp; artisan clay pots delivered in {SITE.city}, {SITE.state} within 24 hours.
          </div>
        </div>

        {/* Bottom Badges */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(149, 213, 178, 0.3)',
            paddingTop: '24px',
            fontSize: '20px',
            color: '#95D5B2',
            fontWeight: 600,
          }}
        >
          <div style={{ display: 'flex', gap: '32px' }}>
            <span>24h Local Delivery</span>
            <span>7-Day Plant Guarantee</span>
            <span>Cash on Delivery</span>
          </div>
          <span style={{ color: '#E89D70' }}>gamlawala.co.in</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
