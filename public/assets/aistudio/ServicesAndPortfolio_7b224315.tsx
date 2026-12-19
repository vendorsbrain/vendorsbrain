import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import {
  IMAGES,
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_ITEMS,
  SERVICES,
  type PortfolioCategory,
  type PortfolioItem,
  type ServiceFilterCategory,
  type ServiceKey,
} from '../data/agencyData';
import { HoverDistortionImage } from './HoverDistortionImage';
import {
  ScrubSplitHeading,
  ScrubSubTitle,
  smoothScrollToTarget,
} from './KineticPrimitives';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

interface ServicesAndPortfolioProps {
  onOpenServiceModal: (key: ServiceKey) => void;
  onOpenPortfolioLightbox: (item: PortfolioItem) => void;
  onSelectServiceForInquiry: (serviceTitle: string) => void;
}

const SERVICE_TABS: { id: ServiceFilterCategory; label: string }[] = [
  { id: 'all', label: 'All Services (9)' },
  { id: 'marketing', label: 'Marketing & Ads' },
  { id: 'creative', label: 'Creative & Creators' },
  { id: 'tech', label: 'Web, App & E-Commerce' },
];

/* SocialOnTable .project-block-four damped requestAnimationFrame (0.08 lerp) cursor-following badge + dual blur image wipe + Lightbox trigger */
function PortfolioKineticCard({
  ref,
  item,
  index,
  onOpenServiceModal,
  onOpenPortfolioLightbox,
}: {
  ref?: React.Ref<HTMLElement>;
  item: PortfolioItem;
  index: number;
  onOpenServiceModal: (key: ServiceKey) => void;
  onOpenPortfolioLightbox: (item: PortfolioItem) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [cardHovered, setCardHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: 24, y: 24 });
  const currentRef = useRef({ x: 24, y: 24 });
  const hoverRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const speed = 0.08;
    const tick = () => {
      if (hoverRef.current && badgeRef.current) {
        currentRef.current.x += (targetRef.current.x - currentRef.current.x) * speed;
        currentRef.current.y += (targetRef.current.y - currentRef.current.y) * speed;
        badgeRef.current.style.transform = `translate3d(${currentRef.current.x}px, ${currentRef.current.y}px, 0)`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [prefersReducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = Math.max(12, Math.min(rect.width - 210, e.clientX - rect.left - 24));
    const y = Math.max(12, Math.min(rect.height - 96, e.clientY - rect.top - 24));
    targetRef.current = { x, y };
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    setCardHovered(true);
    hoverRef.current = true;
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      targetRef.current = {
        x: Math.max(12, Math.min(rect.width - 210, e.clientX - rect.left - 24)),
        y: Math.max(12, Math.min(rect.height - 96, e.clientY - rect.top - 24)),
      };
    }
  };

  const handleMouseLeave = () => {
    setCardHovered(false);
    hoverRef.current = false;
  };

  return (
    <motion.article
      ref={ref}
      layout
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9, transition: { duration: 0.16 } }}
      transition={{ duration: 0.32, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="sot-project-card group flex flex-col justify-between gap-gutter-md p-gutter-md rounded-2xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-brand-orange/80 transition-colors duration-200"
    >
      <div className="flex flex-col gap-gutter-md">
        <div
          ref={cardRef}
          role="button"
          tabIndex={0}
          aria-label={`Open ${item.title} lightbox preview`}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={() => onOpenPortfolioLightbox(item)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenPortfolioLightbox(item);
            }
          }}
          className="img-popup relative overflow-hidden rounded-xl cursor-pointer"
        >
          <HoverDistortionImage
            image1={item.image}
            image2={IMAGES.aboutStudio}
            alt={item.imageAlt}
            fallbackIcon={item.fallbackIcon}
            fallbackLabel={item.title}
            hoverActive={cardHovered}
            className="h-56 w-full"
          />

          {/* SocialOnTable .project-block-four .content-block cursor-following badge */}
          {!prefersReducedMotion && (
            <div ref={badgeRef} className="sot-project-floating-badge">
              <div className="bg-brand-orange text-white px-4 py-2 font-headline text-label-lg whitespace-nowrap shadow-md">
                {item.title}
              </div>
              <div className="bg-[#0D0D0D] text-white px-4 py-1.5 font-mono text-[11px] inline-block uppercase tracking-wider shadow-md">
                {item.tag}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-gutter-xs px-gutter-xs">
          <span className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold">
            {item.tag}
          </span>
          <h3 className="font-headline text-title-lg text-brand-navy dark:text-dark-on-surface">
            {item.title}
          </h3>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {item.description}
          </p>
        </div>
      </div>
      <div className="px-gutter-xs pb-gutter-xs pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={() => onOpenPortfolioLightbox(item)}
          className="inline-flex items-center gap-gutter-xs font-body text-label-md text-brand-orange hover:text-brand-navy dark:hover:text-brand-gold cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            zoom_in
          </span>
          <span>Preview</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenServiceModal(item.serviceKey)}
          className="inline-flex items-center gap-gutter-xs font-body text-label-md text-light-primary dark:text-brand-gold hover:text-brand-orange cursor-pointer whitespace-nowrap"
        >
          <span>View Related Service</span>
          <span
            className="material-symbols-outlined text-title-md transition-transform duration-150 group-hover:translate-x-1"
            aria-hidden="true"
          >
            arrow_forward
          </span>
        </button>
      </div>
    </motion.article>
  );
}

/* GSAP .des-portfolio-wrap / .des-portfolio-panel ScrollTrigger Pinned Stacking Showcase (from script-gsap.js) */
function PortfolioStackedShowcase({
  items,
  onOpenPortfolioLightbox,
  onOpenServiceModal,
}: {
  items: PortfolioItem[];
  onOpenPortfolioLightbox: (item: PortfolioItem) => void;
  onOpenServiceModal: (key: ServiceKey) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || prefersReducedMotion || items.length < 2) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1199px)', () => {
        const panels = wrap.querySelectorAll('.des-portfolio-panel');
        if (!panels.length) return;
        gsap.set(panels, { scale: 1 });

        panels.forEach((panel, index) => {
          const isLast = index === panels.length - 1;
          gsap.to(panel, {
            scale: isLast ? 1 : 0.9,
            ease: 'none',
            scrollTrigger: {
              trigger: panel,
              start: 'top 10%',
              end: 'bottom 68%',
              scrub: true,
              pin: true,
              pinSpacing: false,
              endTrigger: wrap,
            },
          });
        });
      });
    }, wrapRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, items]);

  return (
    <div ref={wrapRef} className="des-portfolio-wrap flex flex-col gap-gutter-xl">
      {items.map((item, idx) => (
        <div
          key={item.id}
          className="des-portfolio-panel rounded-2xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
        >
          <div className="lg:col-span-6 relative overflow-hidden min-h-[260px] lg:min-h-[360px]">
            <ResilientImage
              src={item.image}
              alt={item.imageAlt}
              fallbackIcon={item.fallbackIcon}
              fallbackLabel={item.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-md bg-light-surface dark:bg-dark-surface-container-low">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase">
                  {item.tag}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  0{idx + 1} / 0{items.length}
                </span>
              </div>
              <h3 className="font-headline text-headline-lg text-brand-navy dark:text-dark-on-surface">
                {item.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {item.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={() => onOpenPortfolioLightbox(item)}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-brand-orange text-white font-body text-label-lg hover:bg-brand-navy transition-colors cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  open_in_full
                </span>
                <span>Open Lightbox</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenServiceModal(item.serviceKey)}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-brand-navy dark:text-dark-on-surface font-body text-label-lg hover:border-brand-orange hover:text-brand-orange transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>View Service Scope</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ServicesAndPortfolio({
  onOpenServiceModal,
  onOpenPortfolioLightbox,
  onSelectServiceForInquiry,
}: ServicesAndPortfolioProps) {
  const prefersReducedMotion = useReducedMotion();
  const [serviceFilter, setServiceFilter] = useState<ServiceFilterCategory>('all');
  // Default to SocialOnTable Interactive Split View (.service-block-two + .service-hover-image)
  const [serviceViewMode, setServiceViewMode] = useState<'grid' | 'spotlight'>('spotlight');
  const [hoveredServiceKey, setHoveredServiceKey] = useState<ServiceKey>('digital-marketing');
  const [spotlightImgHovered, setSpotlightImgHovered] = useState(false);
  const [portfolioFilter, setPortfolioFilter] = useState<PortfolioCategory>('all');
  const [portfolioViewMode, setPortfolioViewMode] = useState<'grid' | 'stacked'>('grid');

  const visibleServices =
    serviceFilter === 'all'
      ? SERVICES
      : SERVICES.filter((s) => s.category === serviceFilter);

  const spotlightService =
    visibleServices.find((s) => s.key === hoveredServiceKey) ??
    visibleServices[0] ??
    SERVICES[0];

  const visiblePortfolio =
    portfolioFilter === 'all'
      ? PORTFOLIO_ITEMS
      : PORTFOLIO_ITEMS.filter((p) => p.category === portfolioFilter);

  return (
    <>
      {/* 4. OUR SERVICES (A–I) — SocialOnTable .service-block-two (default) + .service-block-one */}
      <section
        id="services"
        className="bg-light-surface dark:bg-dark-surface py-section-md border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg mb-gutter-xl">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <ScrubSubTitle
                text="What We Do"
                className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase"
              />
              <ScrubSplitHeading
                text="Everything Your Brand Needs to Grow."
                className="font-headline text-display-md-mobile lg:text-display-md text-brand-navy dark:text-dark-on-surface text-balance"
              />
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                From building your brand identity to reaching the right customers, AB GLOBAL provides complete digital solutions designed around your business objectives.
              </p>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-gutter-sm">
              {/* View Switcher (SocialOnTable Interactive Hover List vs Card Grid) */}
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => setServiceViewMode('spotlight')}
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md font-body text-label-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    serviceViewMode === 'spotlight'
                      ? 'bg-brand-orange text-white shadow-xs'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-navy dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    view_sidebar
                  </span>
                  <span>Interactive List</span>
                </button>
                <button
                  type="button"
                  onClick={() => setServiceViewMode('grid')}
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md font-body text-label-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    serviceViewMode === 'grid'
                      ? 'bg-brand-orange text-white shadow-xs'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-navy dark:hover:text-dark-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    grid_view
                  </span>
                  <span>Card Grid</span>
                </button>
              </div>

              {/* Interactive Service Category Filter */}
              <div
                className="flex flex-wrap gap-gutter-xs"
                role="tablist"
                aria-label="Filter services by discipline"
              >
                {SERVICE_TABS.map((tab) => {
                  const isActive = serviceFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setServiceFilter(tab.id)}
                      className={`px-gutter-md py-gutter-sm rounded-full font-body text-label-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-brand-navy dark:bg-brand-gold text-light-on-primary dark:text-brand-navy'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-primary-container dark:hover:bg-dark-surface-container'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {serviceViewMode === 'grid' ? (
            /* 9 Service Cards Grid (.service-block-one + MixItUp staggered fade-scale filtering) */
            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              <AnimatePresence mode="popLayout">
                {visibleServices.map((service, index) => {
                  const serviceNum = service.code.slice(0, 2);
                  return (
                    <motion.article
                      key={service.key}
                      layout
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9, transition: { duration: 0.16 } }}
                      transition={{ duration: 0.3, delay: (index % 3) * 0.045, ease: [0.22, 1, 0.36, 1] }}
                      className="service-card-sot group relative flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-[26px] bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md hover:border-brand-orange overflow-hidden"
                    >
                      <div className="flex flex-col gap-gutter-md">
                        <div className="flex items-center justify-between">
                          <div className="service-card-icon w-11 h-11 rounded-lg bg-light-primary-container dark:bg-dark-primary-container text-brand-navy dark:text-brand-orange flex items-center justify-center">
                            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                              {service.fallbackIcon}
                            </span>
                          </div>
                          <span className="font-headline text-display-md text-light-outline-variant/60 dark:text-dark-outline-variant/70 tabular-nums leading-none select-none">
                            {serviceNum}
                          </span>
                        </div>

                        <div className="overflow-hidden rounded-xl">
                          <ResilientImage
                            src={service.image}
                            alt={service.imageAlt}
                            fallbackIcon={service.fallbackIcon}
                            fallbackLabel={service.title}
                            className="w-full h-40 object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        </div>

                        <div className="service-card-content flex flex-col gap-gutter-xs">
                          <span className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold">
                            {service.code}
                          </span>
                          <h3 className="font-headline text-title-lg text-brand-navy dark:text-dark-on-surface">
                            {service.title}
                          </h3>
                          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {service.description}
                          </p>
                        </div>
                      </div>

                      <footer className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                        <button
                          type="button"
                          onClick={() => onOpenServiceModal(service.key)}
                          className="service-arrow-link inline-flex items-center gap-gutter-xs font-body text-label-lg text-brand-navy dark:text-brand-gold hover:text-brand-orange underline underline-offset-4 cursor-pointer"
                        >
                          <span>View Details</span>
                          <span
                            className="material-symbols-outlined text-title-md transition-transform duration-150 group-hover:translate-x-1"
                            aria-hidden="true"
                          >
                            arrow_forward
                          </span>
                        </button>
                      </footer>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : (
            /* SocialOnTable .service-block-two + .service-hover-image (Notched SVG Mask + qodef clip-path + swipe fill) */
            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              <div className="lg:col-span-7 flex flex-col gap-3">
                {visibleServices.map((service) => {
                  const isActive = spotlightService.key === service.key;
                  return (
                    <div
                      key={service.key}
                      onMouseEnter={() => setHoveredServiceKey(service.key)}
                      onFocus={() => setHoveredServiceKey(service.key)}
                      className={`sot-service-row rounded-[20px] border px-6 py-4 transition-colors duration-200 ${
                        isActive
                          ? 'active border-brand-orange text-white shadow-md'
                          : 'border-light-outline-variant dark:border-white/15 bg-light-surface-container-low dark:bg-dark-surface-container-low text-brand-navy dark:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-gutter-md">
                        <button
                          type="button"
                          onClick={() => onOpenServiceModal(service.key)}
                          className="text-left flex-1 flex items-center gap-6 cursor-pointer"
                        >
                          <span
                            className={`font-mono text-mono-sm shrink-0 ${
                              isActive
                                ? 'text-white/90'
                                : 'text-brand-orange dark:text-brand-gold'
                            }`}
                          >
                            {service.code.slice(0, 2)}
                          </span>
                          <span
                            className={`font-headline text-title-lg lg:text-headline-md transition-colors ${
                              isActive
                                ? 'text-white'
                                : 'text-brand-navy dark:text-white'
                            }`}
                          >
                            {service.title}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenServiceModal(service.key)}
                          aria-label={`Open ${service.title} details`}
                          className={`sot-row-arrow inline-flex items-center justify-center w-11 h-11 rounded-full shrink-0 cursor-pointer ${
                            isActive
                              ? 'bg-white text-brand-navy'
                              : 'bg-brand-navy dark:bg-[#0D0D0D] text-white'
                          }`}
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            arrow_forward
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right Notched Mask Image Reveal Box (.service-hover-image + persistent WebGL liquid hover) */}
              <div className="lg:col-span-5 lg:sticky lg:top-28">
                <div
                  onMouseEnter={() => setSpotlightImgHovered(true)}
                  onMouseLeave={() => setSpotlightImgHovered(false)}
                  className="group relative rounded-[32px] overflow-hidden bg-brand-navy dark:bg-[#0D0D0D] shadow-xl"
                >
                  <div className="sot-service-mask relative h-[430px] w-full">
                    <HoverDistortionImage
                      image1={spotlightService.image}
                      image2={IMAGES.aboutStudio}
                      alt={spotlightService.imageAlt}
                      fallbackIcon={spotlightService.fallbackIcon}
                      fallbackLabel={spotlightService.title}
                      hoverActive={spotlightImgHovered}
                      className="h-full w-full"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0D0D0D] via-[#0D0D0D]/55 to-transparent"
                    />
                  </div>

                  {/* Overlay Text & Link (matching .service-hover-image .content-box) */}
                  <motion.div
                    key={spotlightService.key}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 bottom-0 z-20 p-6 lg:p-8 flex flex-col gap-3"
                  >
                    <span className="font-mono text-mono-sm text-brand-orange uppercase">
                      {spotlightService.tag}
                    </span>
                    <p className="font-body text-body-md text-white/90 line-clamp-3">
                      {spotlightService.description}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {spotlightService.items.slice(0, 3).map((item) => (
                        <span
                          key={item}
                          className="font-body text-[12px] text-white/75"
                        >
                          · {item}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenServiceModal(spotlightService.key)}
                      className="inline-flex items-center gap-2 font-body text-label-lg text-white hover:text-brand-orange underline underline-offset-4 self-start mt-1 cursor-pointer"
                    >
                      <span>Explore Deliverables</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  </motion.div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. OUR WORK / PORTFOLIO */}
      <section
        id="portfolio"
        className="bg-light-background dark:bg-dark-background py-section-md border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg mb-gutter-lg">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <ScrubSubTitle
                text="Our Work"
                className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase"
              />
              <ScrubSplitHeading
                text="Creativity That Speaks. Strategies That Perform."
                className="font-headline text-display-md-mobile lg:text-display-md text-brand-navy dark:text-dark-on-surface text-balance"
              />
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Every project represents a unique business goal. Explore our creative work, marketing campaigns, brand designs, video productions, and digital experiences.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm self-start lg:self-end shrink-0">
              {/* Grid vs GSAP .des-portfolio-wrap Stacked Showcase toggle */}
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => setPortfolioViewMode('grid')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-body text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                    portfolioViewMode === 'grid'
                      ? 'bg-brand-orange text-white'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-navy dark:hover:text-white'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    grid_view
                  </span>
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPortfolioViewMode('stacked')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-body text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                    portfolioViewMode === 'stacked'
                      ? 'bg-brand-orange text-white'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-navy dark:hover:text-white'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    layers
                  </span>
                  <span>Showcase</span>
                </button>
              </div>

              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  smoothScrollToTarget('#contact');
                }}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full border border-light-primary dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low text-light-primary dark:text-dark-on-surface font-body text-label-lg hover:border-brand-orange hover:text-brand-orange transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Start a Project</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </a>
            </div>
          </div>

          {/* Portfolio Categories */}
          <div
            className="flex flex-wrap gap-gutter-sm mb-gutter-xl"
            role="tablist"
            aria-label="Filter portfolio by category"
          >
            {PORTFOLIO_CATEGORIES.map((category) => {
              const isActive = portfolioFilter === category;
              const label = category === 'all' ? 'All Categories' : category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setPortfolioFilter(category)}
                  className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-brand-orange text-white'
                      : 'bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-brand-orange'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {visiblePortfolio.length > 0 ? (
            portfolioViewMode === 'stacked' ? (
              <PortfolioStackedShowcase
                items={visiblePortfolio}
                onOpenPortfolioLightbox={onOpenPortfolioLightbox}
                onOpenServiceModal={onOpenServiceModal}
              />
            ) : (
              <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
                <AnimatePresence mode="popLayout">
                  {visiblePortfolio.map((item, idx) => (
                    <PortfolioKineticCard
                      key={item.id}
                      item={item}
                      index={idx}
                      onOpenServiceModal={onOpenServiceModal}
                      onOpenPortfolioLightbox={onOpenPortfolioLightbox}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )
          ) : (
            <div className="p-gutter-xl rounded-lg bg-light-surface dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase">
                  {portfolioFilter}
                </span>
                <h3 className="font-headline text-title-lg text-brand-navy dark:text-dark-on-surface">
                  {portfolioFilter} Case Study Slot
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl">
                  Approved client campaign visuals and performance summaries for {portfolioFilter} are shared directly during consultation.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
                <button
                  type="button"
                  onClick={() => setPortfolioFilter('all')}
                  className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer whitespace-nowrap"
                >
                  Show All Work
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const mapped =
                      portfolioFilter === 'Social Media Marketing'
                        ? 'Digital Marketing'
                        : portfolioFilter === 'Meta & Google Ads'
                        ? 'Meta Ads'
                        : portfolioFilter === 'Influencer Campaigns'
                        ? 'Influencer Marketing'
                        : 'Digital Marketing';
                    onSelectServiceForInquiry(mapped);
                  }}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-brand-orange text-white font-body text-label-md hover:bg-brand-navy cursor-pointer whitespace-nowrap"
                >
                  <span>Request Samples</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
