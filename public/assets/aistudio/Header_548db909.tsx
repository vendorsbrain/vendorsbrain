import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BLOG_ARTICLES,
  FAQ_ITEMS,
  IMAGES,
  OFFICE_INFO,
  PORTFOLIO_ITEMS,
  SERVICES,
  buildWhatsAppUrl,
  type BlogArticle,
  type PortfolioItem,
  type ServiceKey,
} from '../data/agencyData';
import { smoothScrollToTarget } from './KineticPrimitives';
import { ResilientImage } from './ResilientImage';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenServiceModal: (key: ServiceKey) => void;
  onOpenArticle: (article: BlogArticle) => void;
  onOpenPortfolioLightbox: (item: PortfolioItem) => void;
}

export function Header({
  theme,
  onToggleTheme,
  onOpenServiceModal,
  onOpenArticle,
  onOpenPortfolioLightbox,
}: HeaderProps) {
  const [servicesOpen, setServicesOpen] = useState(false);
  const [megaShiftX, setMegaShiftX] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dropdownWrapperRef = useRef<HTMLDivElement>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      if (
        dropdownWrapperRef.current &&
        !dropdownWrapperRef.current.contains(e.target as Node)
      ) {
        setServicesOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setServicesOpen(false);
        setMobileMenuOpen(false);
        setSearchOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleDocumentClick);
      document.removeEventListener('keydown', handleKeyDown);
      if (hoverCloseTimerRef.current) {
        window.clearTimeout(hoverCloseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!servicesOpen) return;
    const clampMegaMenu = () => {
      const trigger = dropdownWrapperRef.current;
      const menu = megaMenuRef.current;
      if (!trigger || !menu) return;
      const triggerRect = trigger.getBoundingClientRect();
      const menuWidth = menu.offsetWidth || Math.min(920, window.innerWidth - 32);
      const centeredLeft = triggerRect.left + triggerRect.width / 2 - menuWidth / 2;
      const centeredRight = centeredLeft + menuWidth;
      const padding = 16;
      let shift = 0;
      if (centeredLeft < padding) {
        shift = padding - centeredLeft;
      } else if (centeredRight > window.innerWidth - padding) {
        shift = window.innerWidth - padding - centeredRight;
      }
      setMegaShiftX(Math.round(shift));
    };
    clampMegaMenu();
    window.addEventListener('resize', clampMegaMenu);
    return () => window.removeEventListener('resize', clampMegaMenu);
  }, [servicesOpen]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 60);
    } else {
      setSearchQuery('');
    }
  }, [searchOpen]);

  // SocialOnTable mega-menu 120ms anti-flicker hover timer
  const handleMegaEnter = () => {
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
    setServicesOpen(true);
  };

  const handleMegaLeave = () => {
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setServicesOpen(false);
    }, 120);
  };

  const megaColumns = [
    {
      title: 'Growth & Paid Ads',
      desc: 'Full-funnel acquisition & social growth',
      icon: 'campaign',
      items: SERVICES.filter((s) => s.megaGroup === 'growth'),
    },
    {
      title: 'Creative & Creators',
      desc: 'Visual identity, reels & creator collabs',
      icon: 'brush',
      items: SERVICES.filter((s) => s.megaGroup === 'creative'),
    },
    {
      title: 'Tech & Commerce',
      desc: 'Websites, mobile apps & marketplaces',
      icon: 'code',
      items: SERVICES.filter((s) => s.megaGroup === 'tech'),
    },
  ];

  const handleSelectMegaService = (key: ServiceKey) => {
    setServicesOpen(false);
    setMobileMenuOpen(false);
    onOpenServiceModal(key);
  };

  const handleAnchorNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      setMobileMenuOpen(false);
      setServicesOpen(false);
      smoothScrollToTarget(href);
    }
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        services: SERVICES.slice(0, 4),
        portfolio: PORTFOLIO_ITEMS,
        articles: BLOG_ARTICLES,
        faqs: [] as typeof FAQ_ITEMS,
      };
    }

    return {
      services: SERVICES.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.items.some((item) => item.toLowerCase().includes(q))
      ),
      portfolio: PORTFOLIO_ITEMS.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      ),
      articles: BLOG_ARTICLES.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q)
      ),
      faqs: FAQ_ITEMS.filter(
        (f) =>
          f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)
      ),
    };
  }, [searchQuery]);

  const totalMatches =
    searchResults.services.length +
    searchResults.portfolio.length +
    searchResults.articles.length +
    searchResults.faqs.length;

  return (
    <>
      {/* Top Utility Bar */}
      <div className="bg-brand-navy dark:bg-dark-surface-container-lowest text-dark-on-surface border-b border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-lg">
            <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-dark-on-surface-variant">
              <span className="material-symbols-outlined text-title-md text-brand-orange" aria-hidden="true">
                location_on
              </span>
              <span>{OFFICE_INFO.shortLabel}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-gutter-xs font-body text-body-sm text-dark-on-surface-variant">
              <span className="material-symbols-outlined text-title-md text-brand-gold" aria-hidden="true">
                auto_awesome
              </span>
              <span>Technology Meets Creativity</span>
            </span>
          </div>
          <div className="flex items-center gap-gutter-md">
            <a
              href={buildWhatsAppUrl() ?? '#contact'}
              target={buildWhatsAppUrl() ? '_blank' : undefined}
              rel={buildWhatsAppUrl() ? 'noopener noreferrer' : undefined}
              onClick={(e) => {
                if (!buildWhatsAppUrl()) {
                  handleAnchorNav(e, '#contact');
                }
              }}
              className="inline-flex items-center gap-gutter-xs font-body text-label-md text-brand-gold hover:text-brand-orange transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chat
              </span>
              <span>WhatsApp Consultation</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header (Pinned steadily at top without scroll jump animation) */}
      <header className="main-header sticky top-0 z-40 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant shadow-xs">
        <div className="relative max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl h-20 flex items-center justify-between gap-gutter-lg">
          {/* Brand Logo */}
          <a
            href="#home"
            onClick={(e) => handleAnchorNav(e, '#home')}
            className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-gold rounded"
          >
            <div className="w-12 h-12 rounded-full bg-white p-0.5 border border-light-outline-variant dark:border-brand-orange/60 overflow-hidden shrink-0 shadow-xs">
              <ResilientImage
                src={IMAGES.logo}
                alt="AB GLOBAL Logo"
                fallbackIcon="hub"
                fallbackLabel="AB"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-brand-navy dark:text-dark-on-surface leading-none whitespace-nowrap">
                AB GLOBAL
              </span>
              <span className="font-body text-label-md text-brand-orange dark:text-brand-gold whitespace-nowrap">
                Technology Meets Creativity
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-gutter-lg">
            <a
              href="#home"
              onClick={(e) => handleAnchorNav(e, '#home')}
              className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface hover:text-brand-orange transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Home
            </a>
            <a
              href="#about"
              onClick={(e) => handleAnchorNav(e, '#about')}
              className="font-body text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-orange transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              About Us
            </a>

            {/* Services Mega Menu v2 (.sot-mega-parent + .sot-mega-menu--v2) */}
            <div
              className="sot-mega-parent"
              ref={dropdownWrapperRef}
              onMouseEnter={handleMegaEnter}
              onMouseLeave={handleMegaLeave}
            >
              <button
                type="button"
                aria-expanded={servicesOpen}
                aria-controls="services-dropdown-menu"
                onClick={(e) => {
                  e.stopPropagation();
                  setServicesOpen((prev) => !prev);
                }}
                className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-orange transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-3"
              >
                <span>Services</span>
                <span
                  className={`material-symbols-outlined text-title-md transition-transform duration-200 ${
                    servicesOpen ? 'rotate-180 text-brand-orange' : ''
                  }`}
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              <div
                ref={megaMenuRef}
                id="services-dropdown-menu"
                onMouseEnter={handleMegaEnter}
                onMouseLeave={handleMegaLeave}
                style={{
                  transform: `translate3d(calc(-50% + ${megaShiftX}px), ${servicesOpen ? 0 : 8}px, 0)`,
                }}
                className={`sot-mega-menu--v2 absolute left-1/2 top-full w-[min(920px,calc(100vw-32px))] bg-light-surface dark:bg-[#0B0B0B] p-6 z-50 transition-all duration-200 ${
                  servicesOpen
                    ? 'opacity-100 pointer-events-auto visible'
                    : 'opacity-0 pointer-events-none invisible'
                }`}
              >
                <div className="grid grid-cols-3 gap-4">
                  {megaColumns.map((col) => (
                    <div
                      key={col.title}
                      className="sot-mega-card flex flex-col bg-light-surface-container-low dark:bg-[#181818] border border-light-outline-variant dark:border-white/10 rounded-[14px] p-4"
                    >
                      <div className="flex items-start gap-3 pb-3 mb-2 border-b border-light-outline-variant dark:border-white/10">
                        <div className="w-9 h-9 rounded-[10px] bg-brand-orange/15 text-brand-orange flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            {col.icon}
                          </span>
                        </div>
                        <div>
                          <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-brand-orange">
                            {col.title}
                          </p>
                          <p className="font-body text-[12px] text-light-on-surface-variant dark:text-[#9a9a9a] leading-snug">
                            {col.desc}
                          </p>
                        </div>
                      </div>

                      <ul className="flex-1 divide-y divide-light-outline-variant/60 dark:divide-white/5">
                        {col.items.map((service) => (
                          <li key={service.key}>
                            <button
                              type="button"
                              onClick={() => handleSelectMegaService(service.key)}
                              className="sot-mega-item-btn w-full flex items-start gap-2.5 py-2.5 px-1.5 rounded-lg text-left hover:bg-brand-orange/10 transition-colors duration-200 cursor-pointer"
                            >
                              <span className="sot-mega-item-icon w-7 h-7 rounded-[7px] bg-light-surface dark:bg-white/5 text-brand-navy dark:text-white/80 flex items-center justify-center shrink-0 mt-0.5">
                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                  {service.fallbackIcon}
                                </span>
                              </span>
                              <span className="flex flex-col">
                                <span className="font-body text-[13.5px] font-semibold text-brand-navy dark:text-white leading-tight">
                                  {service.title}
                                </span>
                                <span className="font-body text-[11.5px] text-light-on-surface-variant dark:text-[#8f8f8f] leading-snug mt-0.5">
                                  {service.dropdownSubtitle}
                                </span>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>

                      <a
                        href="#services"
                        onClick={(e) => handleAnchorNav(e, '#services')}
                        className="group/cta mt-3 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-brand-orange text-brand-orange font-body text-[12.5px] font-bold hover:bg-brand-orange hover:text-white transition-colors duration-200"
                      >
                        <span>Explore Category</span>
                        <span
                          className="material-symbols-outlined text-[15px] transition-transform duration-200 group-hover/cta:translate-x-1"
                          aria-hidden="true"
                        >
                          arrow_forward
                        </span>
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <a
              href="#portfolio"
              onClick={(e) => handleAnchorNav(e, '#portfolio')}
              className="font-body text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-orange transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Portfolio
            </a>
            <a
              href="#blog"
              onClick={(e) => handleAnchorNav(e, '#blog')}
              className="font-body text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-orange transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Blog
            </a>
            <a
              href="#contact"
              onClick={(e) => handleAnchorNav(e, '#contact')}
              className="font-body text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-orange transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Contact Us
            </a>
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search services, work, and insights"
              title="Search (Ctrl+K)"
              className="search-btn inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-brand-navy dark:text-dark-on-surface hover:border-brand-orange hover:text-brand-orange transition-colors duration-150 cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                search
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-brand-navy dark:text-brand-gold hover:border-brand-orange transition-colors duration-150 cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>

            <a
              href="#contact"
              onClick={(e) => handleAnchorNav(e, '#contact')}
              className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-brand-navy dark:bg-brand-orange text-white font-body text-label-lg transition-colors duration-150 ease-out hover:bg-brand-orange dark:hover:bg-brand-gold dark:hover:text-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold whitespace-nowrap shrink-0"
            >
              <span>Get Free Consultation</span>
            </a>

            {/* Mobile Menu Button */}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="mobile-nav-toggler lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-brand-orange cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* SocialOnTable Off-Canvas Mobile Drawer with Services Accordion */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="lg:hidden overflow-hidden border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-[#0B0B0B]"
            >
              <nav aria-label="Mobile navigation" className="px-gutter-md py-gutter-lg flex flex-col gap-gutter-sm">
                <a
                  href="#home"
                  onClick={(e) => handleAnchorNav(e, '#home')}
                  className="py-2 font-body text-title-md text-light-on-surface dark:text-dark-on-surface border-b border-light-outline-variant/50 dark:border-white/10"
                >
                  Home
                </a>
                <a
                  href="#about"
                  onClick={(e) => handleAnchorNav(e, '#about')}
                  className="py-2 font-body text-title-md text-light-on-surface dark:text-dark-on-surface border-b border-light-outline-variant/50 dark:border-white/10"
                >
                  About Us
                </a>

                {/* Mobile Accordion Services */}
                <div className="border-b border-light-outline-variant/50 dark:border-white/10 pb-2">
                  <button
                    type="button"
                    aria-expanded={mobileServicesOpen}
                    onClick={() => setMobileServicesOpen((p) => !p)}
                    className="w-full py-2 flex items-center justify-between font-body text-title-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                  >
                    <span>Services (A–I)</span>
                    <span
                      className={`material-symbols-outlined transition-transform duration-200 ${
                        mobileServicesOpen ? 'rotate-180 text-brand-orange' : ''
                      }`}
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {mobileServicesOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden pl-3 flex flex-col gap-1.5 pt-1"
                      >
                        {SERVICES.map((svc) => (
                          <button
                            key={svc.key}
                            type="button"
                            onClick={() => handleSelectMegaService(svc.key)}
                            className="text-left py-1.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-brand-orange cursor-pointer"
                          >
                            {svc.title}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <a
                  href="#portfolio"
                  onClick={(e) => handleAnchorNav(e, '#portfolio')}
                  className="py-2 font-body text-title-md text-light-on-surface dark:text-dark-on-surface border-b border-light-outline-variant/50 dark:border-white/10"
                >
                  Portfolio
                </a>
                <a
                  href="#process"
                  onClick={(e) => handleAnchorNav(e, '#process')}
                  className="py-2 font-body text-title-md text-light-on-surface dark:text-dark-on-surface border-b border-light-outline-variant/50 dark:border-white/10"
                >
                  Working Process
                </a>
                <a
                  href="#faq"
                  onClick={(e) => handleAnchorNav(e, '#faq')}
                  className="py-2 font-body text-title-md text-light-on-surface dark:text-dark-on-surface border-b border-light-outline-variant/50 dark:border-white/10"
                >
                  FAQs
                </a>
                <a
                  href="#blog"
                  onClick={(e) => handleAnchorNav(e, '#blog')}
                  className="py-2 font-body text-title-md text-light-on-surface dark:text-dark-on-surface border-b border-light-outline-variant/50 dark:border-white/10"
                >
                  Blog &amp; Insights
                </a>
                <a
                  href="#contact"
                  onClick={(e) => handleAnchorNav(e, '#contact')}
                  className="mt-2 inline-flex items-center justify-center px-gutter-lg py-gutter-md rounded-full bg-brand-navy dark:bg-brand-orange text-white font-body text-label-lg"
                >
                  Get Free Consultation
                </a>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* SocialOnTable Header Search Overlay (.search-popup / .moblie-search-active) */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label="Search AB GLOBAL"
            className="search-back-drop fixed inset-0 z-50 bg-brand-ink/75 backdrop-blur-sm flex items-start justify-center p-4 pt-16 sm:pt-24 overflow-y-auto"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl overflow-hidden"
            >
              {/* Search Input Bar */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <span className="material-symbols-outlined text-headline-md text-brand-orange shrink-0" aria-hidden="true">
                  search
                </span>
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search services, Meta Ads, website builds, FAQs, or insights..."
                  className="flex-1 bg-transparent font-body text-body-lg text-brand-navy dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/60 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="close-search inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-brand-orange hover:text-brand-orange cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              {/* Live Results */}
              <div className="p-5 max-h-[65vh] overflow-y-auto flex flex-col gap-5">
                {totalMatches === 0 ? (
                  <div className="py-8 text-center flex flex-col items-center gap-2">
                    <span className="material-symbols-outlined text-display-md text-light-outline" aria-hidden="true">
                      search_off
                    </span>
                    <p className="font-headline text-title-md text-brand-navy dark:text-dark-on-surface">
                      No results for &quot;{searchQuery}&quot;
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Try searching for Meta Ads, Website, Branding, Video, or App Development.
                    </p>
                  </div>
                ) : (
                  <>
                    {searchResults.services.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <p className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase">
                          Services
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {searchResults.services.map((svc) => (
                            <button
                              key={svc.key}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                onOpenServiceModal(svc.key);
                              }}
                              className="flex items-start gap-3 p-3 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low hover:border-brand-orange text-left transition-colors cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-title-lg text-brand-orange shrink-0 mt-0.5" aria-hidden="true">
                                {svc.fallbackIcon}
                              </span>
                              <div className="min-w-0">
                                <p className="font-headline text-title-md text-brand-navy dark:text-dark-on-surface truncate">
                                  {svc.title}
                                </p>
                                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                                  {svc.dropdownSubtitle}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.portfolio.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <p className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase">
                          Portfolio Showcase
                        </p>
                        <div className="flex flex-col gap-2">
                          {searchResults.portfolio.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                onOpenPortfolioLightbox(item);
                              }}
                              className="flex items-center justify-between gap-3 p-3 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant hover:border-brand-orange text-left transition-colors cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="font-headline text-title-md text-brand-navy dark:text-dark-on-surface truncate">
                                  {item.title}
                                </p>
                                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                                  {item.category} · {item.description}
                                </p>
                              </div>
                              <span className="material-symbols-outlined text-title-md text-brand-orange shrink-0" aria-hidden="true">
                                open_in_full
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.articles.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <p className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase">
                          Insights &amp; Articles
                        </p>
                        <div className="flex flex-col gap-2">
                          {searchResults.articles.map((art) => (
                            <button
                              key={art.id}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                onOpenArticle(art);
                              }}
                              className="flex items-center justify-between gap-3 p-3 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant hover:border-brand-orange text-left transition-colors cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="font-headline text-title-md text-brand-navy dark:text-dark-on-surface truncate">
                                  {art.title}
                                </p>
                                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                                  {art.category} · {art.readTime}
                                </p>
                              </div>
                              <span className="material-symbols-outlined text-title-md text-brand-orange shrink-0" aria-hidden="true">
                                arrow_forward
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.faqs.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <p className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase">
                          FAQs
                        </p>
                        <div className="flex flex-col gap-2">
                          {searchResults.faqs.map((faq) => (
                            <button
                              key={faq.q}
                              type="button"
                              onClick={() => {
                                setSearchOpen(false);
                                smoothScrollToTarget('#faq');
                              }}
                              className="p-3 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant hover:border-brand-orange text-left transition-colors cursor-pointer"
                            >
                              <p className="font-headline text-title-md text-brand-navy dark:text-dark-on-surface">
                                {faq.q}
                              </p>
                              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2 mt-1">
                                {faq.a}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
