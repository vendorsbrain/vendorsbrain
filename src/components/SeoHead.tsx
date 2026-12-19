import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  type?: 'website' | 'article';
  image?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
  noIndex?: boolean;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

let analyticsInitialized = false;

function initOptionalAnalytics(): void {
  if (analyticsInitialized) return;
  analyticsInitialized = true;

  const gsc = ((import.meta.env.VITE_GSC_VERIFICATION as string | undefined) || '').trim();
  if (gsc) {
    upsertMeta('name', 'google-site-verification', gsc);
  }

  const gaId = ((import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined) || '').trim();
  if (gaId && /^G-[A-Z0-9]{6,15}$/.test(gaId)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
    document.head.appendChild(script);

    const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = (...args: unknown[]) => {
      w.dataLayer?.push(args);
    };
    w.gtag('js', new Date());
    w.gtag('config', gaId, { anonymize_ip: true });
  }
}

export function SeoHead({ title, description, type = 'website', image, jsonLd, noIndex = false }: SeoHeadProps) {
  useEffect(() => {
    initOptionalAnalytics();

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    upsertMeta('property', 'og:url', canonicalUrl);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    if (image) {
      const absImage = image.startsWith('http') ? image : `${window.location.origin}${image}`;
      upsertMeta('property', 'og:image', absImage);
      upsertMeta('name', 'twitter:image', absImage);
    }

    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    if (typeof w.gtag === 'function') {
      w.gtag('event', 'page_view', { page_path: window.location.pathname, page_title: title });
    }

    const existingLd = document.getElementById('vb-page-jsonld');
    if (jsonLd) {
      const script = existingLd || document.createElement('script');
      script.id = 'vb-page-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingLd) document.head.appendChild(script);
    } else if (existingLd) {
      existingLd.remove();
    }

    return () => {
      const node = document.getElementById('vb-page-jsonld');
      if (node) node.remove();
    };
  }, [title, description, type, image, jsonLd, noIndex]);

  return null;
}
