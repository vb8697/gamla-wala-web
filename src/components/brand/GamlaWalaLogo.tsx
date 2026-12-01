import React from 'react';

export type LogoVariant =
  | 'horizontal'
  | 'stacked'
  | 'icon-only'
  | 'badge'
  | 'app-icon'
  | 'inverted'
  | 'monochrome';

interface GamlaWalaLogoProps {
  variant?: LogoVariant;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
}

/**
 * Handcrafted Terracotta Gamla + Home Doorway Arch + Botanical Sprout Mark
 */
export function GamlaWalaMark({
  className = 'w-10 h-10',
  potColor = '#D97B48',
  leafColor = '#1B5E3B',
  veinColor = '#F8F6EE',
}: {
  className?: string;
  potColor?: string;
  leafColor?: string;
  veinColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="GamlaWala Plant and Pot Emblem"
    >
      {/* Left Arched Botanical Leaf */}
      <path
        d="M48 55 C40 42 26 30 16 26 C18 40 30 51 48 55 Z"
        fill={leafColor}
      />
      {/* Right Arched Botanical Leaf */}
      <path
        d="M52 55 C60 42 74 30 84 26 C82 40 70 51 52 55 Z"
        fill={leafColor}
      />
      {/* Central Rising Sprout Leaf */}
      <path
        d="M50 54 C42 38 42 18 50 8 C58 18 58 38 50 54 Z"
        fill={leafColor}
      />

      {/* Delicate Botanical Leaf Veins */}
      <path
        d="M50 51 Q50 32 50 18 M46 52 Q35 42 24 33 M54 52 Q65 42 76 33"
        stroke={veinColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* Sculpted Terracotta Rim */}
      <rect
        x="21"
        y="56"
        width="58"
        height="10.5"
        rx="5.25"
        fill={potColor}
      />

      {/* Potter's Wheel Rim Shadow Band */}
      <path
        d="M26 66.5 L74 66.5 L73 70.5 L27 70.5 Z"
        fill="#0F3D28"
        opacity="0.16"
      />

      {/* Sculpted Clay Pot Body */}
      <path
        d="M26 66.5 L31 85 C32.5 91 37 94 43 94 L57 94 C63 94 67.5 91 69 85 L74 66.5 Z"
        fill={potColor}
      />

      {/* Subtle Home Doorway Arch ("Har Ghar") */}
      <path
        d="M44 94 L44 82.5 C44 79 46.7 76.5 50 76.5 C53.3 76.5 56 79 56 82.5 L56 94"
        fill={veinColor}
        opacity="0.35"
      />
    </svg>
  );
}

/**
 * GamlaWala Circular Stamp / Seal Badge
 */
export function GamlaWalaSeal({
  className = 'w-24 h-24',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="GamlaWala Official Seal"
    >
      <circle cx="100" cy="100" r="96" fill="#0F3D28" stroke="#1B5E3B" strokeWidth="2" />
      <circle cx="100" cy="100" r="88" stroke="#F8F6EE" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.4" />
      <circle cx="100" cy="100" r="82" stroke="#F8F6EE" strokeWidth="1.5" />

      {/* Center Plant Mark */}
      <g transform="translate(55, 55) scale(0.9)">
        <path d="M48 55 C40 42 26 30 16 26 C18 40 30 51 48 55 Z" fill="#95D5B2" />
        <path d="M52 55 C60 42 74 30 84 26 C82 40 70 51 52 55 Z" fill="#95D5B2" />
        <path d="M50 54 C42 38 42 18 50 8 C58 18 58 38 50 54 Z" fill="#95D5B2" />
        <path
          d="M50 51 Q50 32 50 18 M46 52 Q35 42 24 33 M54 52 Q65 42 76 33"
          stroke="#0F3D28"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.7"
        />
        <rect x="21" y="56" width="58" height="10.5" rx="5.25" fill="#E89D70" />
        <path d="M26 66.5 L31 85 C32.5 91 37 94 43 94 L57 94 C63 94 67.5 91 69 85 L74 66.5 Z" fill="#E89D70" />
        <path d="M44 94 L44 82.5 C44 79 46.7 76.5 50 76.5 C53.3 76.5 56 79 56 82.5 L56 94" fill="#0F3D28" opacity="0.45" />
      </g>

      <path d="M26 100 C24 96 28 92 30 96 C30 100 28 102 26 100 Z" fill="#95D5B2" />
      <path d="M174 100 C172 96 176 92 178 96 C178 100 176 102 174 100 Z" fill="#95D5B2" />

      <defs>
        <path id="topArc" d="M 32 100 A 68 68 0 0 1 168 100" />
        <path id="bottomArc" d="M 168 104 A 68 68 0 0 1 32 104" />
      </defs>

      <text
        fill="#F8F6EE"
        fontSize="15"
        fontWeight="800"
        letterSpacing="2"
        fontFamily="var(--font-poppins), var(--font-inter), system-ui, sans-serif"
      >
        <textPath href="#topArc" startOffset="50%" textAnchor="middle">
          GamlaWala
        </textPath>
      </text>

      <text
        fill="#95D5B2"
        fontSize="10"
        fontWeight="700"
        letterSpacing="2.5"
        fontFamily="var(--font-inter), system-ui, sans-serif"
      >
        <textPath href="#bottomArc" startOffset="50%" textAnchor="middle">
          Har Ghar Hariyali
        </textPath>
      </text>
    </svg>
  );
}

/**
 * GamlaWala Mobile App Icon (Squircle with cream background + plant mark)
 */
export function GamlaWalaAppIcon({
  className = 'w-16 h-16',
}: {
  className?: string;
}) {
  return (
    <div
      className={`rounded-3xl bg-[#F8F6EE] p-2 flex items-center justify-center shadow-lg border border-[#1B5E3B]/10 ${className}`}
    >
      <GamlaWalaMark className="w-full h-full" potColor="#D97B48" leafColor="#1B5E3B" veinColor="#F8F6EE" />
    </div>
  );
}

/**
 * Main GamlaWala Logo Component
 */
export function GamlaWalaLogo({
  variant = 'horizontal',
  className = '',
  size = 'md',
  showTagline = true,
}: GamlaWalaLogoProps) {
  const sizeMap = {
    sm: { mark: 'w-7 h-7', text: 'text-lg', sub: 'text-[9px]' },
    md: { mark: 'w-8 h-8 sm:w-10 sm:h-10', text: 'text-lg sm:text-2xl', sub: 'text-[8px] sm:text-[11px]' },
    lg: { mark: 'w-12 h-12 sm:w-14 sm:h-14', text: 'text-2xl sm:text-3xl', sub: 'text-[10px] sm:text-xs' },
    xl: { mark: 'w-16 h-16 sm:w-20 sm:h-20', text: 'text-3xl sm:text-4xl', sub: 'text-xs sm:text-sm' },
  }[size];

  if (variant === 'icon-only') {
    return <GamlaWalaMark className={sizeMap.mark} />;
  }

  if (variant === 'app-icon') {
    return <GamlaWalaAppIcon className={sizeMap.mark} />;
  }

  if (variant === 'badge') {
    return <GamlaWalaSeal className={sizeMap.mark} />;
  }

  // Inverted (For Dark Green Footer / Banners)
  if (variant === 'inverted') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <GamlaWalaMark
          className={sizeMap.mark}
          potColor="#E89D70"
          leafColor="#95D5B2"
          veinColor="#0F3D28"
        />
        <div className="flex flex-col">
          <div className="flex items-center">
            <span
              className={`font-semibold font-heading tracking-tight text-[#F8F6EE] leading-none ${sizeMap.text}`}
            >
              Gamla<span className="text-[#E89D70]">Wala</span>
            </span>
            <svg
              className="w-3.5 h-3.5 -mt-3.5 -ml-0.5 text-[#95D5B2] fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M17 8C8 10 5 19 5 19C5 19 14 19 18 13C19.5 10.5 19 9 17 8Z" />
            </svg>
          </div>
          {showTagline && (
            <div className="flex items-center gap-2 mt-1">
              <span className="h-[1px] w-3 bg-[#95D5B2]/45" />
              <span
                className={`font-medium tracking-[0.2em] uppercase text-[#F8F6EE]/85 leading-tight ${sizeMap.sub}`}
              >
                Har Ghar Hariyali
              </span>
              <span className="h-[1px] w-3 bg-[#95D5B2]/45" />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Monochrome (Forest Green for all elements)
  if (variant === 'monochrome') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <GamlaWalaMark
          className={sizeMap.mark}
          potColor="#1B5E3B"
          leafColor="#1B5E3B"
          veinColor="#F8F6EE"
        />
        <div className="flex flex-col">
          <div className="flex items-center">
            <span
              className={`font-semibold font-heading tracking-tight text-[#1B5E3B] leading-none ${sizeMap.text}`}
            >
              GamlaWala
            </span>
            <svg
              className="w-3.5 h-3.5 -mt-3.5 -ml-0.5 text-[#1B5E3B] fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M17 8C8 10 5 19 5 19C5 19 14 19 18 13C19.5 10.5 19 9 17 8Z" />
            </svg>
          </div>
          {showTagline && (
            <div className="flex items-center gap-2 mt-1">
              <span className="h-[1px] w-3 bg-[#1B5E3B]/40" />
              <span
                className={`font-semibold tracking-[0.2em] uppercase text-[#1B5E3B] leading-tight ${sizeMap.sub}`}
              >
                Har Ghar Hariyali
              </span>
              <span className="h-[1px] w-3 bg-[#1B5E3B]/40" />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Stacked Logo (Centered icon above text)
  if (variant === 'stacked') {
    return (
      <div className={`flex flex-col items-center text-center gap-2 ${className}`}>
        <GamlaWalaMark
          className={sizeMap.mark}
          potColor="#D97B48"
          leafColor="#1B5E3B"
          veinColor="#F8F6EE"
        />
        <div className="flex flex-col items-center">
          <div className="flex items-center">
            <span
              className={`font-semibold font-heading tracking-tight text-[#0F3D28] leading-none ${sizeMap.text}`}
            >
              Gamla<span className="text-[#C2623A]">Wala</span>
            </span>
            <svg
              className="w-3.5 h-3.5 -mt-3.5 -ml-0.5 text-[#1B5E3B] fill-current"
              viewBox="0 0 24 24"
            >
              <path d="M17 8C8 10 5 19 5 19C5 19 14 19 18 13C19.5 10.5 19 9 17 8Z" />
            </svg>
          </div>
          {showTagline && (
            <div className="flex items-center gap-2 mt-1.5">
              <span className="h-[1px] w-4 bg-[#1B5E3B]/35" />
              <span
                className={`font-semibold tracking-[0.2em] uppercase text-[#1B5E3B] leading-tight ${sizeMap.sub}`}
              >
                Har Ghar Hariyali
              </span>
              <span className="h-[1px] w-4 bg-[#1B5E3B]/35" />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Default: Primary Horizontal Lockup
  return (
    <div className={`flex items-center gap-2 sm:gap-3 ${className}`}>
      <GamlaWalaMark
        className={sizeMap.mark}
        potColor="#D97B48"
        leafColor="#1B5E3B"
        veinColor="#F8F6EE"
      />
      <div className="flex flex-col">
        <div className="flex items-center">
          <span
            className={`font-semibold font-heading tracking-tight text-[#0F3D28] leading-none ${sizeMap.text}`}
          >
            Gamla<span className="text-[#C2623A]">Wala</span>
          </span>
          <svg
            className="w-3 h-3 sm:w-3.5 sm:h-3.5 -mt-2.5 sm:-mt-3.5 -ml-0.5 text-[#1B5E3B] fill-current"
            viewBox="0 0 24 24"
          >
            <path d="M17 8C8 10 5 19 5 19C5 19 14 19 18 13C19.5 10.5 19 9 17 8Z" />
          </svg>
        </div>
        {showTagline && (
          <div className="flex items-center gap-1 sm:gap-1.5 mt-0.5 sm:mt-1">
            <span className="h-[1px] w-2 sm:w-3 bg-[#1B5E3B]/35" />
            <span
              className={`font-semibold tracking-[0.14em] sm:tracking-[0.22em] uppercase text-[#1B5E3B] leading-tight whitespace-nowrap ${sizeMap.sub}`}
            >
              Har Ghar Hariyali
            </span>
            <span className="h-[1px] w-2 sm:w-3 bg-[#1B5E3B]/35" />
          </div>
        )}
      </div>
    </div>
  );
}
