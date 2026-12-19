import { useId } from 'react';
import { safeImageSrc } from '../utils/sanitize';

interface BrandLogoProps {
  logoUrl?: string;
  size?: 'sm' | 'md';
}

export function BrandLogo({ logoUrl, size = 'md' }: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `vb-grad-${uid}`;
  const glowId = `vb-glow-${uid}`;
  const cleanLogo = safeImageSrc(logoUrl);
  const dim = size === 'sm' ? 28 : 34;

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      {cleanLogo ? (
        <img
          src={cleanLogo}
          alt="VendorsBrain logo"
          referrerPolicy="no-referrer"
          className="h-8 w-8 rounded-lg object-contain"
        />
      ) : (
        <svg
          width={dim}
          height={dim}
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <defs>
            <linearGradient id={gradId} x1="6" y1="8" x2="30" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7C5CFF" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
            <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Subtle neural cross-synapse */}
          <path
            d="M11 16L25 16"
            stroke={`url(#${gradId})`}
            strokeOpacity="0.45"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          {/* Primary V neural lines */}
          <path
            d="M6.5 8.5L18 28.5L29.5 8.5"
            stroke={`url(#${gradId})`}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Outer nodes */}
          <circle cx="6.5" cy="8.5" r="2.6" fill="#7C5CFF" />
          <circle cx="29.5" cy="8.5" r="2.6" fill="#22D3EE" />
          <circle cx="11.2" cy="16" r="1.5" fill="#7C5CFF" fillOpacity="0.85" />
          <circle cx="24.8" cy="16" r="1.5" fill="#22D3EE" fillOpacity="0.85" />
          {/* Glowing center vertex node */}
          <circle cx="18" cy="28.5" r="3.6" fill="#B6FF3B" filter={`url(#${glowId})`} />
          <circle cx="18" cy="28.5" r="1.5" fill="#EDEEF5" />
        </svg>
      )}
      <span
        className={`font-display tracking-tight leading-none ${
          size === 'sm' ? 'text-lg' : 'text-[1.25rem]'
        }`}
      >
        <span className="font-light text-[#0E1020] dark:text-[#EDEEF5]">vendors</span>
        <span className="font-bold bg-gradient-to-r from-[#5B3DF5] to-[#006B7D] dark:from-[#7C5CFF] dark:to-[#22D3EE] bg-clip-text text-transparent">
          brain
        </span>
      </span>
    </span>
  );
}
