import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { ServiceIcon } from './ServiceIcon';
import { isExternalHttpUrl, safeHref } from '../utils/sanitize';

export function Navbar() {
  const { services, settings } = useApp();
  const location = useLocation();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!megaOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [megaOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const openMega = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };

  const scheduleCloseMega = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMegaOpen(false), 140);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
      isActive
        ? 'text-[#0E1020] dark:text-[#EDEEF5]'
        : 'text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-50 h-16 md:h-20 border-b border-[#D4D6E4]/80 dark:border-[#2F3038]/80 glass-nav">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <Link
            to="/"
            aria-label="VendorsBrain home"
            className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] rounded-lg"
          >
            <BrandLogo logoUrl={settings.logoUrl} />
          </Link>

          {/* Zone 2: Desktop navigation links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 lg:gap-8">
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={openMega}
              onMouseLeave={scheduleCloseMega}
            >
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-haspopup="true"
                aria-controls="services-mega-menu"
                onClick={() => setMegaOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer py-2 ${
                  location.pathname.startsWith('/services') || megaOpen
                    ? 'text-[#0E1020] dark:text-[#EDEEF5]'
                    : 'text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5]'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${megaOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {megaOpen && (
                  <motion.div
                    id="services-mega-menu"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="fixed left-0 right-0 top-20 z-50 px-6"
                    onMouseEnter={openMega}
                    onMouseLeave={scheduleCloseMega}
                  >
                    <div className="max-w-5xl mx-auto rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF]/95 dark:bg-[#0E1020]/95 backdrop-blur-xl shadow-2xl p-6 lg:p-8">
                      <div className="flex items-center justify-between border-b border-[#D4D6E4]/70 dark:border-[#2F3038]/80 pb-4 mb-5">
                        <p className="text-sm font-medium text-[#0E1020] dark:text-[#EDEEF5]">
                          Capabilities engineered for measurable outcomes
                        </p>
                        <Link
                          to="/contact"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5B3DF5] dark:text-[#22D3EE] hover:underline whitespace-nowrap shrink-0"
                        >
                          <span>Request custom scope</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                        {services.slice(0, 6).map((service, idx) => (
                          <Link
                            key={service.id}
                            to={`/services/${service.slug}`}
                            className="group rounded-xl p-4 border border-transparent hover:border-[#D4D6E4] dark:hover:border-[#2F3038] hover:bg-[#EEF0F8]/70 dark:hover:bg-[#161932]/80 transition-all duration-150"
                          >
                            <div className="flex items-start gap-3">
                              <div className="mt-0.5 text-[#5B3DF5] dark:text-[#22D3EE] shrink-0">
                                <ServiceIcon name={service.icon} className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-display text-sm font-semibold text-[#0E1020] dark:text-[#EDEEF5] group-hover:text-[#5B3DF5] dark:group-hover:text-[#B6FF3B] transition-colors">
                                  {String(idx + 1).padStart(2, '0')}. {service.title}
                                </p>
                                <p className="mt-1 text-xs text-[#4E5066] dark:text-[#ABAAB5] line-clamp-2 leading-relaxed">
                                  {service.shortDescription}
                                </p>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink to="/portfolio" className={navLinkClass}>
              Portfolio
            </NavLink>
            <NavLink to="/blog" className={navLinkClass}>
              Blog
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Zone 3: Single primary CTA (+ mobile menu trigger) */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="hidden md:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm font-semibold hover:bg-[#95DA03] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080F]"
            >
              Book a Call
            </Link>
            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#D4D6E4] dark:border-[#2F3038] text-[#0E1020] dark:text-[#EDEEF5] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-40 md:hidden bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Mobile navigation"
              className="absolute top-16 right-0 bottom-0 w-full max-w-sm bg-[#F7F8FC] dark:bg-[#0E1020] border-l border-[#D4D6E4] dark:border-[#2F3038] p-6 overflow-y-auto flex flex-col justify-between"
            >
              <div className="space-y-1">
                <button
                  type="button"
                  aria-expanded={mobileServicesOpen}
                  onClick={() => setMobileServicesOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between py-3 px-2 text-base font-medium text-[#0E1020] dark:text-[#EDEEF5] border-b border-[#D4D6E4]/60 dark:border-[#2F3038]/60 cursor-pointer"
                >
                  <span>Services</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${mobileServicesOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {mobileServicesOpen && (
                  <div className="pl-3 py-2 space-y-1 border-b border-[#D4D6E4]/60 dark:border-[#2F3038]/60">
                    {services.slice(0, 6).map((service) => (
                      <Link
                        key={service.id}
                        to={`/services/${service.slug}`}
                        className="flex items-center gap-3 py-2.5 text-sm text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5]"
                      >
                        <ServiceIcon name={service.icon} className="w-4 h-4 text-[#5B3DF5] dark:text-[#22D3EE]" />
                        <span>{service.title}</span>
                      </Link>
                    ))}
                  </div>
                )}

                {[
                  { to: '/portfolio', label: 'Portfolio' },
                  { to: '/blog', label: 'Blog' },
                  { to: '/about', label: 'About' },
                  { to: '/contact', label: 'Contact' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="block py-3 px-2 text-base font-medium text-[#0E1020] dark:text-[#EDEEF5] border-b border-[#D4D6E4]/60 dark:border-[#2F3038]/60"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="pt-6 space-y-5">
                <Link
                  to="/contact"
                  className="w-full inline-flex items-center justify-center px-6 py-3.5 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm font-semibold hover:bg-[#95DA03] transition-colors"
                >
                  Book a Free Consultation
                </Link>
                <div className="flex items-center justify-center gap-5 text-xs text-[#4E5066] dark:text-[#ABAAB5]">
                  {[
                    { url: settings.socialLinks?.linkedin, label: 'LinkedIn' },
                    { url: settings.socialLinks?.instagram, label: 'Instagram' },
                    { url: settings.socialLinks?.twitter, label: 'X' },
                  ]
                    .filter((s) => isExternalHttpUrl(s.url))
                    .map((s) => (
                      <a
                        key={s.label}
                        href={safeHref(s.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center min-h-[44px] px-1 hover:text-[#22D3EE]"
                      >
                        {s.label}
                      </a>
                    ))}
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
