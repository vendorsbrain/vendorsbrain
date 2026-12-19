import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import {
  CONTACT_INFO,
  IMAGES,
  OFFICE_INFO,
  buildWhatsAppUrl,
  type BlogArticle,
  type PortfolioItem,
  type ServiceItem,
  type ServiceKey,
} from '../data/agencyData';
import { smoothScrollToTarget } from './KineticPrimitives';
import { ResilientImage } from './ResilientImage';

interface FooterProps {
  onOpenServiceModal: (key: ServiceKey) => void;
  onOpenLegalModal: (type: 'privacy' | 'terms') => void;
}

const FOOTER_SERVICES: { label: string; key: ServiceKey }[] = [
  { label: 'Digital Marketing', key: 'digital-marketing' },
  { label: 'Social Media Management', key: 'digital-marketing' },
  { label: 'Meta Ads', key: 'meta-ads' },
  { label: 'Google Ads', key: 'google-ads' },
  { label: 'Graphic Design', key: 'graphic-design' },
  { label: 'Video Production', key: 'video-production' },
  { label: 'Website Development', key: 'website-development' },
  { label: 'Influencer Marketing', key: 'influencer-marketing' },
  { label: 'Application Development', key: 'app-development' },
  { label: 'E-commerce Management', key: 'ecommerce-management' },
];

export function Footer({ onOpenServiceModal, onOpenLegalModal }: FooterProps) {
  const handleAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      smoothScrollToTarget(href);
    }
  };

  return (
    <footer className="bg-dark-surface-container-lowest text-dark-on-surface border-t border-dark-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl pt-section-sm pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter-xl pb-gutter-xl border-b border-dark-outline-variant">
          {/* Brand Info */}
          <div className="lg:col-span-4 flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-12 h-12 rounded-full bg-white p-0.5 border border-brand-gold/50 overflow-hidden shrink-0">
                <ResilientImage
                  src={IMAGES.logo}
                  alt="AB GLOBAL Logo"
                  fallbackIcon="hub"
                  fallbackLabel="AB"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <div>
                <p className="font-headline text-title-lg text-dark-on-surface">AB GLOBAL</p>
                <p className="font-body text-label-md text-brand-gold">
                  Technology Meets Creativity.
                </p>
              </div>
            </div>
            <p className="font-body text-body-sm text-dark-on-surface-variant max-w-sm">
              We help businesses grow through strategic digital marketing, creative solutions, and technology-driven services.
            </p>
            <div className="flex flex-col gap-gutter-xs text-dark-on-surface-variant max-w-sm">
              <div className="flex items-start gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-brand-gold shrink-0 mt-0.5" aria-hidden="true">
                  location_on
                </span>
                <p className="font-body text-body-sm">
                  <strong className="text-dark-on-surface">{OFFICE_INFO.title}:</strong> {OFFICE_INFO.floor}, {OFFICE_INFO.street} (Landmark: {OFFICE_INFO.landmark})
                </p>
              </div>
              <a
                href={`tel:${CONTACT_INFO.phoneDisplay.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-dark-on-surface-variant hover:text-brand-gold transition-colors"
              >
                <span className="material-symbols-outlined text-title-md text-brand-gold shrink-0" aria-hidden="true">
                  call
                </span>
                <span>{CONTACT_INFO.phoneDisplay}</span>
              </a>
              <a
                href={buildWhatsAppUrl() ?? '#contact'}
                target={buildWhatsAppUrl() ? '_blank' : undefined}
                rel={buildWhatsAppUrl() ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-dark-on-surface-variant hover:text-brand-gold transition-colors"
              >
                <span className="material-symbols-outlined text-title-md text-brand-gold shrink-0" aria-hidden="true">
                  chat
                </span>
                <span>WhatsApp: {CONTACT_INFO.whatsappDisplay}</span>
              </a>
              <a
                href={`mailto:${CONTACT_INFO.businessEmail}`}
                className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-dark-on-surface-variant hover:text-brand-gold transition-colors break-all"
              >
                <span className="material-symbols-outlined text-title-md text-brand-gold shrink-0" aria-hidden="true">
                  mail
                </span>
                <span>{CONTACT_INFO.businessEmail}</span>
              </a>
            </div>
            <div className="flex flex-wrap gap-gutter-md pt-gutter-xs">
              {['Instagram', 'Facebook', 'LinkedIn', 'YouTube'].map((channel) => (
                <a
                  key={channel}
                  href="#contact"
                  onClick={(e) => handleAnchor(e, '#contact')}
                  className="font-body text-label-md text-dark-on-surface-variant hover:text-brand-gold"
                >
                  {channel}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-headline text-title-md text-dark-on-surface mb-gutter-xs">
              Quick Links
            </h3>
            {[
              { label: 'Home', href: '#home' },
              { label: 'About Us', href: '#about' },
              { label: 'Services', href: '#services' },
              { label: 'Portfolio', href: '#portfolio' },
              { label: 'Blog', href: '#blog' },
              { label: 'Contact Us', href: '#contact' },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchor(e, link.href)}
                className="font-body text-body-sm text-dark-on-surface-variant hover:text-brand-gold"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Our Services */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
            <h3 className="font-headline text-title-md text-dark-on-surface mb-gutter-xs">
              Our Services
            </h3>
            <div className="grid grid-cols-2 gap-gutter-sm">
              {FOOTER_SERVICES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onOpenServiceModal(item.key)}
                  className="text-left font-body text-body-sm text-dark-on-surface-variant hover:text-brand-gold cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            © 2026 AB GLOBAL. All Rights Reserved.
          </p>
          <div className="flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => onOpenLegalModal('privacy')}
              className="font-body text-body-sm text-dark-on-surface-variant hover:text-brand-gold cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegalModal('terms')}
              className="font-body text-body-sm text-dark-on-surface-variant hover:text-brand-gold cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* SocialOnTable-style SVG Circular Scroll-Progress Back-to-Top Button (GSAP ScrollToPlugin) */
export function ScrollProgressButton() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      setProgress(pct);
      setVisible(scrollTop > 260);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <button
      id="back-top"
      type="button"
      onClick={() => smoothScrollToTarget(0)}
      aria-label="Scroll back to top"
      className="fixed bottom-20 right-6 z-40 w-12 h-12 rounded-full bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-lg flex items-center justify-center text-brand-navy dark:text-brand-gold hover:scale-105 transition-transform duration-150 cursor-pointer"
    >
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth="2.5"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="#FF6B1E"
          strokeWidth="2.5"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
      </svg>
      <span className="material-symbols-outlined absolute text-title-md" aria-hidden="true">
        arrow_upward
      </span>
    </button>
  );
}

/* MagnificPopup / Fancybox Lightbox Gallery Modal (.img-popup) */
interface PortfolioLightboxModalProps {
  item: PortfolioItem | null;
  items: PortfolioItem[];
  onClose: () => void;
  onSelectItem: (item: PortfolioItem) => void;
  onOpenService: (key: ServiceKey) => void;
}

export function PortfolioLightboxModal({
  item,
  items,
  onClose,
  onSelectItem,
  onOpenService,
}: PortfolioLightboxModalProps) {
  useEffect(() => {
    if (!item) return;
    const currentIndex = items.findIndex((p) => p.id === item.id);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        const nextIdx = (currentIndex + 1) % items.length;
        onSelectItem(items[nextIdx]);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        const prevIdx = (currentIndex - 1 + items.length) % items.length;
        onSelectItem(items[prevIdx]);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [item, items, onClose, onSelectItem]);

  if (!item) return null;

  const currentIdx = Math.max(
    0,
    items.findIndex((p) => p.id === item.id)
  );
  const goPrev = () =>
    onSelectItem(items[(currentIdx - 1 + items.length) % items.length]);
  const goNext = () =>
    onSelectItem(items[(currentIdx + 1) % items.length]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lightbox-portfolio-title"
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-[#05080F]/90 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl rounded-2xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Media Frame */}
          <div className="relative bg-[#0B0F19] aspect-video max-h-[60vh] flex items-center justify-center overflow-hidden">
            <ResilientImage
              src={item.image}
              alt={item.imageAlt}
              fallbackIcon={item.fallbackIcon}
              fallbackLabel={item.title}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/65 text-white border border-white/20 flex items-center justify-center hover:bg-brand-orange transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous showcase item"
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 text-white border border-white/20 flex items-center justify-center hover:bg-brand-orange transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next showcase item"
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 text-white border border-white/20 flex items-center justify-center hover:bg-brand-orange transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Caption & Controls */}
          <div className="p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-3 font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase">
                <span>{item.tag}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  0{currentIdx + 1} / 0{items.length}
                </span>
              </div>
              <h3
                id="lightbox-portfolio-title"
                className="font-headline text-headline-md text-brand-navy dark:text-dark-on-surface"
              >
                {item.title}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenService(item.serviceKey)}
              className="inline-flex items-center gap-2 px-gutter-lg py-gutter-sm rounded-full bg-brand-orange text-white font-body text-label-lg hover:bg-brand-navy transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Explore Service</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

interface ServiceModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onRequestConsultation: (serviceTitle: string) => void;
}

export function ServiceModal({
  service,
  onClose,
  onRequestConsultation,
}: ServiceModalProps) {
  useEffect(() => {
    if (!service) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [service, onClose]);

  if (!service) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-service-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-brand-ink/70 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md"
      >
        <div className="flex items-start justify-between gap-gutter-md">
          <div>
            <span className="font-mono text-mono-sm text-light-secondary dark:text-brand-gold uppercase">
              {service.tag}
            </span>
            <h3
              id="modal-service-title"
              className="font-headline text-headline-md text-brand-navy dark:text-dark-on-surface mt-gutter-xs"
            >
              {service.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service details"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {service.description}
        </p>

        <div className="p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
          <p className="font-headline text-title-md text-brand-navy dark:text-dark-on-surface mb-gutter-sm">
            Included Deliverables
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
            {service.items.map((item) => (
              <li key={item} className="flex items-center gap-gutter-xs">
                <span
                  className="material-symbols-outlined text-title-md text-light-secondary dark:text-brand-gold shrink-0"
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-gutter-md pt-gutter-sm">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onRequestConsultation(service.title)}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-brand-gold text-light-on-primary dark:text-brand-navy font-body text-label-lg hover:bg-light-tertiary dark:hover:bg-brand-gold-soft cursor-pointer"
          >
            <span>Request Consultation</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface ArticleModalProps {
  article: BlogArticle | null;
  onClose: () => void;
  onDiscussStrategy: (serviceTitle: string) => void;
}

export function ArticleModal({
  article,
  onClose,
  onDiscussStrategy,
}: ArticleModalProps) {
  useEffect(() => {
    if (!article) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [article, onClose]);

  if (!article) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-article-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-brand-ink/70 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-gutter-md">
          <div>
            <span className="font-mono text-mono-sm text-light-secondary dark:text-brand-gold uppercase">
              {article.tag} · {article.readTime}
            </span>
            <h3
              id="modal-article-title"
              className="font-headline text-headline-md text-brand-navy dark:text-dark-on-surface mt-gutter-xs"
            >
              {article.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-gutter-md pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
          {article.body.map((paragraph, index) => (
            <p
              key={index}
              className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed"
            >
              {paragraph}
            </p>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-gutter-md pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => onDiscussStrategy(article.relatedService)}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-brand-gold text-light-on-primary dark:text-brand-navy font-body text-label-lg hover:bg-light-tertiary dark:hover:bg-brand-gold-soft cursor-pointer"
          >
            <span>Discuss {article.relatedService}</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface LegalModalProps {
  type: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export function LegalModal({ type, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!type) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [type, onClose]);

  if (!type) return null;

  const isPrivacy = type === 'privacy';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-legal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-brand-ink/70 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md"
      >
        <div className="flex items-start justify-between gap-gutter-md">
          <div>
            <span className="font-mono text-mono-sm text-light-secondary dark:text-brand-gold uppercase">
              AB GLOBAL · JAIPUR
            </span>
            <h3
              id="modal-legal-title"
              className="font-headline text-headline-md text-brand-navy dark:text-dark-on-surface mt-gutter-xs"
            >
              {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal dialog"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {isPrivacy
            ? 'Information submitted through the AB GLOBAL consultation form (name, business name, email, phone number, and project details) is used solely to respond to your inquiry and prepare customized digital marketing or engineering proposals.'
            : 'All project scopes, timelines, and deliverables for digital marketing, creative production, and web or application development are confirmed in writing via formal proposal prior to execution.'}
        </p>

        <div className="flex justify-end pt-gutter-sm">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-brand-gold text-light-on-primary dark:text-brand-navy font-body text-label-lg hover:bg-light-tertiary dark:hover:bg-brand-gold-soft cursor-pointer"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}
