import { useEffect, useId, useState } from 'react';
import { safeImageSrc } from '../utils/sanitize';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
  accent?: 'violet' | 'cyan' | 'lime';
}

export function SmartImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  loading = 'lazy',
  accent = 'violet',
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const uid = useId().replace(/:/g, '');
  const validSrc = safeImageSrc(src);

  useEffect(() => {
    setFailed(false);
  }, [validSrc]);

  const glowColor =
    accent === 'cyan'
      ? 'rgba(34,211,238,0.22)'
      : accent === 'lime'
        ? 'rgba(182,255,59,0.18)'
        : 'rgba(124,92,255,0.24)';

  const gradId = `fb-${accent}-${uid}`;
  const gridId = `grid-${accent}-${uid}`;

  if (!validSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden bg-[#0E1020] flex items-center justify-center ${className}`}
      >
        <svg
          className="absolute inset-0 w-full h-full opacity-70"
          viewBox="0 0 400 260"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={gradId} cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor={glowColor} />
              <stop offset="100%" stopColor="rgba(7,8,15,0)" />
            </radialGradient>
            <pattern id={gridId} width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(237,238,245,0.06)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="400" height="260" fill="#0A0C18" />
          <rect width="400" height="260" fill={`url(#${gridId})`} />
          <rect width="400" height="260" fill={`url(#${gradId})`} />
          <path d="M90 190 L200 72 L310 190" stroke="#7C5CFF" strokeOpacity="0.45" strokeWidth="1.5" fill="none" />
          <path d="M140 136 L260 136" stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="1" />
          <circle cx="90" cy="190" r="3" fill="#7C5CFF" />
          <circle cx="310" cy="190" r="3" fill="#22D3EE" />
          <circle cx="200" cy="72" r="4" fill="#B6FF3B" />
        </svg>
        {fallbackTitle && (
          <span className="relative z-10 px-6 text-center font-display text-sm font-semibold text-[#EDEEF5]/85">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
