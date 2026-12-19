/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ContactAndBlog } from './components/ContactAndBlog';
import {
  ArticleModal,
  Footer,
  LegalModal,
  PortfolioLightboxModal,
  ScrollProgressButton,
  ServiceModal,
} from './components/FooterAndModals';
import { Header } from './components/Header';
import { HeroAndAbout } from './components/HeroAndAbout';
import { CustomCursor, smoothScrollToTarget } from './components/KineticPrimitives';
import { MarqueeSection } from './components/MarqueeSection';
import { Preloader } from './components/Preloader';
import { ProcessWhyTeamFaq } from './components/ProcessWhyTeamFaq';
import { ServicesAndPortfolio } from './components/ServicesAndPortfolio';
import {
  PORTFOLIO_ITEMS,
  SERVICES,
  buildWhatsAppUrl,
  type BlogArticle,
  type PortfolioItem,
  type ServiceKey,
} from './data/agencyData';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark')
        ? 'dark'
        : 'light';
    }
    return 'light';
  });

  const [activeModalServiceKey, setActiveModalServiceKey] =
    useState<ServiceKey | null>(null);
  const [selectedInquiryService, setSelectedInquiryService] =
    useState<string>('Digital Marketing');
  const [activeArticle, setActiveArticle] = useState<BlogArticle | null>(null);
  const [activePortfolioItem, setActivePortfolioItem] =
    useState<PortfolioItem | null>(null);
  const [legalModalType, setLegalModalType] = useState<'privacy' | 'terms' | null>(
    null
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ab-global-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const activeService =
    SERVICES.find((s) => s.key === activeModalServiceKey) ?? null;

  const scrollToContactWithService = (serviceTitle: string) => {
    setActiveModalServiceKey(null);
    setActiveArticle(null);
    setActivePortfolioItem(null);
    setSelectedInquiryService(serviceTitle);
    smoothScrollToTarget('#contact');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface font-body transition-colors duration-200">
      <CustomCursor />
      <Preloader />

      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenServiceModal={(key) => setActiveModalServiceKey(key)}
        onOpenArticle={(article) => setActiveArticle(article)}
        onOpenPortfolioLightbox={(item) => setActivePortfolioItem(item)}
      />

      <main className="flex-1">
        <HeroAndAbout />
        <ServicesAndPortfolio
          onOpenServiceModal={(key) => setActiveModalServiceKey(key)}
          onOpenPortfolioLightbox={(item) => setActivePortfolioItem(item)}
          onSelectServiceForInquiry={scrollToContactWithService}
        />
        <MarqueeSection />
        <ProcessWhyTeamFaq />
        <ContactAndBlog
          selectedService={selectedInquiryService}
          onChangeSelectedService={setSelectedInquiryService}
          onOpenArticle={(article) => setActiveArticle(article)}
        />
      </main>

      <Footer
        onOpenServiceModal={(key) => setActiveModalServiceKey(key)}
        onOpenLegalModal={(type) => setLegalModalType(type)}
      />

      <ServiceModal
        service={activeService}
        onClose={() => setActiveModalServiceKey(null)}
        onRequestConsultation={scrollToContactWithService}
      />

      <PortfolioLightboxModal
        item={activePortfolioItem}
        items={PORTFOLIO_ITEMS}
        onClose={() => setActivePortfolioItem(null)}
        onSelectItem={(item) => setActivePortfolioItem(item)}
        onOpenService={(key) => {
          setActivePortfolioItem(null);
          setActiveModalServiceKey(key);
        }}
      />

      <ArticleModal
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
        onDiscussStrategy={scrollToContactWithService}
      />

      <LegalModal
        type={legalModalType}
        onClose={() => setLegalModalType(null)}
      />

      <ScrollProgressButton />

      {/* Floating WhatsApp Integration Button */}
      <a
        href={buildWhatsAppUrl() ?? '#contact'}
        target={buildWhatsAppUrl() ? '_blank' : undefined}
        rel={buildWhatsAppUrl() ? 'noopener noreferrer' : undefined}
        onClick={(e) => {
          if (!buildWhatsAppUrl()) {
            e.preventDefault();
            smoothScrollToTarget('#contact');
          }
        }}
        aria-label="Chat with AB GLOBAL on WhatsApp"
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-brand-gold text-brand-navy shadow-lg border border-brand-navy hover:bg-brand-gold-soft transition-transform duration-150 hover:scale-105 whitespace-nowrap"
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          chat
        </span>
        <span className="font-body text-label-lg">WhatsApp Us</span>
      </a>
    </div>
  );
}
