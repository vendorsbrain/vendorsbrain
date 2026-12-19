import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'image',
  fallbackLabel,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-gutter-xs bg-light-primary-container dark:bg-dark-primary-container border border-light-outline-variant dark:border-dark-outline-variant text-light-primary dark:text-dark-on-primary-container p-gutter-md text-center ${className}`}
      >
        <span className="material-symbols-outlined text-headline-md text-light-secondary dark:text-brand-gold" aria-hidden="true">
          {fallbackIcon}
        </span>
        <span className="font-body text-label-md text-brand-navy dark:text-dark-on-surface line-clamp-2">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
