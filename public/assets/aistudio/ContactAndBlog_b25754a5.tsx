import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  BLOG_ARTICLES,
  BLOG_CATEGORIES,
  CONTACT_INFO,
  OFFICE_INFO,
  buildWhatsAppUrl,
  type BlogArticle,
} from '../data/agencyData';
import {
  ScrubSplitHeading,
  ScrubSubTitle,
  ScrollDriftText,
} from './KineticPrimitives';

interface ContactAndBlogProps {
  selectedService: string;
  onChangeSelectedService: (service: string) => void;
  onOpenArticle: (article: BlogArticle) => void;
}

const SERVICE_OPTIONS = [
  'Digital Marketing',
  'Meta Ads',
  'Google Ads',
  'Graphic Design & Branding',
  'Video Production & Editing',
  'Website Development',
  'Influencer Marketing',
  'Application Development',
  'E-commerce Management',
  'Complete Package',
];

const ENGAGEMENT_SCOPES = [
  { id: 'single', label: 'Single Service' },
  { id: 'retainer', label: 'Monthly Retainer' },
  { id: 'bundle', label: 'Complete Launch Package' },
] as const;

const ENQUIRY_THROTTLE_KEY = 'abglobal_enquiry_hits';
const THROTTLE_WINDOW_MS = 10 * 60 * 1000;
const THROTTLE_MAX_HITS = 3;

function sanitizeSingleLine(raw: string, maxLen: number): string {
  return raw
    .replace(/[\r\n\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeMultiline(raw: string, maxLen: number): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function isClientRateLimited(): boolean {
  try {
    const now = Date.now();
    const raw = window.localStorage.getItem(ENQUIRY_THROTTLE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const hits = Array.isArray(parsed)
      ? parsed.filter((ts): ts is number => typeof ts === 'number' && now - ts < THROTTLE_WINDOW_MS)
      : [];
    return hits.length >= THROTTLE_MAX_HITS;
  } catch {
    return false;
  }
}

function recordClientSubmission(): void {
  try {
    const now = Date.now();
    const raw = window.localStorage.getItem(ENQUIRY_THROTTLE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const hits = Array.isArray(parsed)
      ? parsed.filter((ts): ts is number => typeof ts === 'number' && now - ts < THROTTLE_WINDOW_MS)
      : [];
    hits.push(now);
    window.localStorage.setItem(ENQUIRY_THROTTLE_KEY, JSON.stringify(hits));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function ContactAndBlog({
  selectedService,
  onChangeSelectedService,
  onOpenArticle,
}: ContactAndBlogProps) {
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(selectedService || 'Digital Marketing');
  const [engagementScope, setEngagementScope] = useState<string>('Single Service');
  const [selectOpen, setSelectOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const formStartedAtRef = useRef<number>(Date.now());
  const [submittedSummary, setSubmittedSummary] = useState<{
    name: string;
    service: string;
    scope: string;
    deliveryStatus: 'delivered' | 'fallback';
    statusMessage: string;
    whatsappUrl: string | null;
    mailtoUrl: string | null;
  } | null>(null);
  const [activeBlogCategory, setActiveBlogCategory] = useState<string>('all');

  const prefersReducedMotion = useReducedMotion();
  const [dropdownDirection, setDropdownDirection] = useState<'down' | 'up'>('down');
  const [highlightedOptionIdx, setHighlightedOptionIdx] = useState<number>(() =>
    Math.max(0, SERVICE_OPTIONS.indexOf(service))
  );
  const selectWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedService) {
      setService(selectedService);
      const idx = SERVICE_OPTIONS.indexOf(selectedService);
      if (idx >= 0) setHighlightedOptionIdx(idx);
    }
  }, [selectedService]);

  const updateDropdownPlacement = () => {
    const el = selectWrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    if (spaceBelow < 260 && spaceAbove > spaceBelow) {
      setDropdownDirection('up');
    } else {
      setDropdownDirection('down');
    }
  };

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        selectWrapperRef.current &&
        !selectWrapperRef.current.contains(e.target as Node)
      ) {
        setSelectOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectOpen(false);
    };
    document.addEventListener('click', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('click', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    if (!selectOpen) return;
    updateDropdownPlacement();
    window.addEventListener('resize', updateDropdownPlacement);
    window.addEventListener('scroll', updateDropdownPlacement, { passive: true });
    return () => {
      window.removeEventListener('resize', updateDropdownPlacement);
      window.removeEventListener('scroll', updateDropdownPlacement);
    };
  }, [selectOpen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError('');
    setSubmittedSummary(null);

    const cleanName = sanitizeSingleLine(fullName, 100);
    const cleanBusiness = sanitizeSingleLine(businessName, 120);
    const cleanEmail = sanitizeSingleLine(email, 254).toLowerCase();
    const cleanPhone = sanitizeSingleLine(phone, 24);
    const cleanMessage = sanitizeMultiline(message, 2000);

    if (cleanName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }

    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
    if (!emailRegex.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    const phoneDigits = cleanPhone.replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 16 || !/^[+\d\s\-().]+$/.test(cleanPhone)) {
      setFormError('Please enter a valid phone number.');
      return;
    }

    if (cleanMessage.length < 5) {
      setFormError('Please tell us briefly about your project requirements (at least 5 characters).');
      return;
    }

    const chosenService =
      service === 'Complete Package'
        ? 'Complete Digital Growth Package'
        : service;

    const inquiryBody = [
      `Hello AB GLOBAL Team,`,
      `Name: ${cleanName}`,
      cleanBusiness ? `Business: ${cleanBusiness}` : null,
      `Email: ${cleanEmail}`,
      `Phone: ${cleanPhone}`,
      `Service: ${chosenService}`,
      `Engagement Model: ${engagementScope}`,
      `Details: ${cleanMessage}`,
    ]
      .filter(Boolean)
      .join('\n');

    const whatsappUrl = buildWhatsAppUrl(inquiryBody);
    const mailtoUrl = CONTACT_INFO.enquiryEmail
      ? `mailto:${CONTACT_INFO.enquiryEmail}?subject=${encodeURIComponent(
          `AB GLOBAL Inquiry: ${chosenService} (${cleanName})`
        )}&body=${encodeURIComponent(inquiryBody)}`
      : null;

    // Honeypot check: silently acknowledge without calling external mail service
    if (websiteHoneypot.trim().length > 0) {
      setSubmittedSummary({
        name: cleanName,
        service: chosenService,
        scope: engagementScope,
        deliveryStatus: 'delivered',
        statusMessage: 'Thank you for contacting AB GLOBAL.',
        whatsappUrl,
        mailtoUrl,
      });
      setFullName('');
      setBusinessName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setWebsiteHoneypot('');
      return;
    }

    // Minimum interactive fill-time check
    if (Date.now() - formStartedAtRef.current < 1000) {
      setFormError('Please review your enquiry details and try submitting again.');
      return;
    }

    if (isClientRateLimited()) {
      setFormError(
        'Too many enquiries sent recently. Please wait a few minutes or contact us directly on WhatsApp (+91 87647 13393).'
      );
      return;
    }

    const web3FormsKey = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ?? '').trim();

    setIsSubmitting(true);
    try {
      let delivered = false;
      let providerMessage = '';

      if (web3FormsKey) {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: web3FormsKey,
            subject: `New Website Enquiry: ${chosenService} — ${cleanName}`,
            from_name: 'AB GLOBAL Website',
            replyto: cleanEmail,
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            business_name: cleanBusiness || 'Not provided',
            service: chosenService,
            engagement_model: engagementScope,
            message: cleanMessage,
            botcheck: false,
          }),
        });

        const data = (await response.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
        } | null;

        delivered = Boolean(response.ok && data?.success === true);
        providerMessage = data?.message || '';
      } else {
        const response = await fetch(
          `https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_INFO.enquiryEmail)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              name: cleanName,
              email: cleanEmail,
              phone: cleanPhone,
              business_name: cleanBusiness || 'Not provided',
              service: chosenService,
              engagement_model: engagementScope,
              message: cleanMessage,
              _subject: `New Website Enquiry: ${chosenService} — ${cleanName}`,
              _replyto: cleanEmail,
              _template: 'table',
              _captcha: 'false',
            }),
          }
        );

        const data = (await response.json().catch(() => null)) as {
          success?: boolean | string;
          message?: string;
        } | null;

        delivered = Boolean(
          response.ok && (data?.success === true || data?.success === 'true')
        );
        providerMessage = data?.message || '';
      }

      if (delivered) {
        recordClientSubmission();
        setSubmittedSummary({
          name: cleanName,
          service: chosenService,
          scope: engagementScope,
          deliveryStatus: 'delivered',
          statusMessage:
            'Your enquiry has been submitted to AB GLOBAL. Our Jaipur team will review your requirements and contact you shortly.',
          whatsappUrl,
          mailtoUrl,
        });
        setFullName('');
        setBusinessName('');
        setEmail('');
        setPhone('');
        setMessage('');
        setWebsiteHoneypot('');
        formStartedAtRef.current = Date.now();
        return;
      }

      const needsActivation = /activat/i.test(providerMessage);
      setSubmittedSummary({
        name: cleanName,
        service: chosenService,
        scope: engagementScope,
        deliveryStatus: 'fallback',
        statusMessage: needsActivation
          ? 'Email forwarding is awaiting one-time activation on abglobal0303@gmail.com. Meanwhile, please click "Continue on WhatsApp" or "Send via Email" below to reach us immediately.'
          : 'Direct automated submission could not be confirmed right now. Please click "Continue on WhatsApp" or "Send via Email" below to send your enquiry instantly.',
        whatsappUrl,
        mailtoUrl,
      });
    } catch {
      setSubmittedSummary({
        name: cleanName,
        service: chosenService,
        scope: engagementScope,
        deliveryStatus: 'fallback',
        statusMessage:
          'Unable to reach the automated form service right now. Please send your prepared enquiry instantly via WhatsApp or your email app below.',
        whatsappUrl,
        mailtoUrl,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredArticles =
    activeBlogCategory === 'all'
      ? BLOG_ARTICLES
      : BLOG_ARTICLES.filter((a) => a.category === activeBlogCategory);

  const selectedServiceLabel =
    service === 'Complete Package'
      ? 'Complete Digital Growth Package'
      : service;

  return (
    <>
      {/* 11. CONTACT US */}
      <section
        id="contact"
        className="bg-light-background dark:bg-dark-background py-section-md border-b border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-5 flex flex-col gap-gutter-lg"
            >
              <div className="flex flex-col gap-gutter-sm">
                <ScrubSubTitle
                  text="Contact Us"
                  className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase"
                />
                <ScrollDriftText distance={24}>
                  <ScrubSplitHeading
                    text="Let's Build Something Great Together."
                    className="font-headline text-display-md-mobile lg:text-display-md text-brand-navy dark:text-dark-on-surface text-balance"
                  />
                </ScrollDriftText>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Have a business idea, a marketing challenge, or a project in mind? Let&apos;s discuss how AB GLOBAL can help you take the next step towards digital growth.
                </p>
              </div>

              <div className="flex flex-col gap-gutter-md p-gutter-lg rounded-lg bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex items-start gap-gutter-md">
                  <span className="material-symbols-outlined text-title-lg text-light-secondary dark:text-brand-gold" aria-hidden="true">
                    call
                  </span>
                  <div>
                    <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Phone
                    </p>
                    {CONTACT_INFO.phoneDisplay ? (
                      <a
                        href={`tel:${CONTACT_INFO.phoneDisplay.replace(/[^+\d]/g, '')}`}
                        className="font-body text-title-md text-brand-navy dark:text-dark-on-surface hover:text-brand-orange transition-colors"
                      >
                        {CONTACT_INFO.phoneDisplay}
                      </a>
                    ) : (
                      <p className="font-body text-title-md text-brand-navy dark:text-dark-on-surface">
                        [Add Official Business Number]
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-gutter-md">
                  <span className="material-symbols-outlined text-title-lg text-light-secondary dark:text-brand-gold" aria-hidden="true">
                    chat
                  </span>
                  <div>
                    <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      WhatsApp
                    </p>
                    {buildWhatsAppUrl() ? (
                      <a
                        href={buildWhatsAppUrl() ?? '#contact'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-body text-title-md text-brand-navy dark:text-dark-on-surface hover:text-brand-orange transition-colors"
                      >
                        {CONTACT_INFO.whatsappDisplay}
                      </a>
                    ) : (
                      <p className="font-body text-title-md text-brand-navy dark:text-dark-on-surface">
                        [Add WhatsApp Number]
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-gutter-md">
                  <span className="material-symbols-outlined text-title-lg text-light-secondary dark:text-brand-gold" aria-hidden="true">
                    mail
                  </span>
                  <div>
                    <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Business &amp; Enquiry Email
                    </p>
                    {CONTACT_INFO.businessEmail ? (
                      <a
                        href={`mailto:${CONTACT_INFO.businessEmail}`}
                        className="font-body text-title-md text-brand-navy dark:text-dark-on-surface hover:text-brand-orange transition-colors break-all"
                      >
                        {CONTACT_INFO.businessEmail}
                      </a>
                    ) : (
                      <p className="font-body text-title-md text-brand-navy dark:text-dark-on-surface">
                        [Add Official Business Email]
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-gutter-md">
                  <span className="material-symbols-outlined text-title-lg text-light-secondary dark:text-brand-gold shrink-0 mt-0.5" aria-hidden="true">
                    location_on
                  </span>
                  <div className="flex flex-col gap-1">
                    <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {OFFICE_INFO.title}
                    </p>
                    <p className="font-body text-title-md text-brand-navy dark:text-dark-on-surface leading-snug">
                      {OFFICE_INFO.floor}, {OFFICE_INFO.street}
                    </p>
                    <p className="font-body text-body-sm text-brand-orange dark:text-brand-gold font-medium">
                      Landmark: {OFFICE_INFO.landmark}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="lg:col-span-7"
            >
              <form
                id="inquiry-form"
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-gutter-md p-gutter-lg lg:p-gutter-xl rounded-xl bg-light-surface dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-sm"
              >
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="company-website-hp">Leave this field blank</label>
                  <input
                    id="company-website-hp"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteHoneypot}
                    onChange={(e) => setWebsiteHoneypot(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Full Name
                    </span>
                    <input
                      type="text"
                      required
                      name="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant/70 focus:border-light-primary dark:focus:border-brand-gold focus:ring-2 focus:ring-light-primary-container dark:focus:ring-brand-gold/25 focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Business Name
                    </span>
                    <input
                      type="text"
                      name="businessName"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Company or brand name"
                      className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant/70 focus:border-light-primary dark:focus:border-brand-gold focus:ring-2 focus:ring-light-primary-container dark:focus:ring-brand-gold/25 focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Email Address
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined absolute left-gutter-md text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
                        aria-hidden="true"
                      >
                        mail
                      </span>
                      <input
                        type="email"
                        required
                        name="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        inputMode="email"
                        className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant/70 focus:border-light-primary dark:focus:border-brand-gold focus:ring-2 focus:ring-light-primary-container dark:focus:ring-brand-gold/25 focus:outline-none"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Phone Number
                    </span>
                    <div className="relative flex items-center">
                      <span
                        className="material-symbols-outlined absolute left-gutter-md text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
                        aria-hidden="true"
                      >
                        call
                      </span>
                      <input
                        type="tel"
                        required
                        name="phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        inputMode="tel"
                        className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant/70 focus:border-light-primary dark:focus:border-brand-gold focus:ring-2 focus:ring-light-primary-container dark:focus:ring-brand-gold/25 focus:outline-none"
                      />
                    </div>
                  </label>
                </div>

                {/* Custom Accessible NiceSelect Dropdown (.niceSelect + Popper viewport-flip) */}
                <div className="flex flex-col gap-gutter-xs" ref={selectWrapperRef}>
                  <span
                    id="inquiry-service-label"
                    className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface"
                  >
                    Service Required
                  </span>
                  <div className="relative">
                    <button
                      type="button"
                      id="inquiry-service-select"
                      aria-haspopup="listbox"
                      aria-expanded={selectOpen}
                      aria-labelledby="inquiry-service-label inquiry-service-select"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!selectOpen) {
                          updateDropdownPlacement();
                          const idx = SERVICE_OPTIONS.indexOf(service);
                          if (idx >= 0) setHighlightedOptionIdx(idx);
                        }
                        setSelectOpen((prev) => !prev);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          if (!selectOpen) {
                            updateDropdownPlacement();
                            setSelectOpen(true);
                          } else {
                            setHighlightedOptionIdx((prev) => (prev + 1) % SERVICE_OPTIONS.length);
                          }
                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault();
                          if (!selectOpen) {
                            updateDropdownPlacement();
                            setSelectOpen(true);
                          } else {
                            setHighlightedOptionIdx(
                              (prev) => (prev - 1 + SERVICE_OPTIONS.length) % SERVICE_OPTIONS.length
                            );
                          }
                        } else if (e.key === 'Enter' && selectOpen) {
                          e.preventDefault();
                          const picked = SERVICE_OPTIONS[highlightedOptionIdx];
                          if (picked) {
                            setService(picked);
                            onChangeSelectedService(picked);
                          }
                          setSelectOpen(false);
                        }
                      }}
                      className="w-full flex items-center justify-between rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface hover:border-brand-orange focus:border-light-primary dark:focus:border-brand-gold focus:ring-2 focus:ring-light-primary-container dark:focus:ring-brand-gold/25 focus:outline-none cursor-pointer"
                    >
                      <span className="truncate">{selectedServiceLabel}</span>
                      <span
                        className={`material-symbols-outlined text-title-md transition-transform duration-200 ${
                          selectOpen ? 'rotate-180 text-brand-orange' : ''
                        }`}
                        aria-hidden="true"
                      >
                        expand_more
                      </span>
                    </button>

                    <AnimatePresence>
                      {selectOpen && (
                        <motion.ul
                          role="listbox"
                          aria-labelledby="inquiry-service-label"
                          initial={{ opacity: 0, y: dropdownDirection === 'up' ? 6 : -6, scale: 0.99 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: dropdownDirection === 'up' ? 6 : -6, scale: 0.99 }}
                          transition={{ duration: 0.16 }}
                          className={`absolute left-0 right-0 z-30 max-h-60 overflow-y-auto rounded-lg bg-light-surface dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shadow-xl py-1 ${
                            dropdownDirection === 'up' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
                          }`}
                        >
                          {SERVICE_OPTIONS.map((opt, idx) => {
                            const label =
                              opt === 'Complete Package'
                                ? 'Complete Digital Growth Package'
                                : opt;
                            const isSelected = service === opt;
                            const isFocused = highlightedOptionIdx === idx;
                            return (
                              <li
                                key={opt}
                                role="option"
                                aria-selected={isSelected}
                                onMouseEnter={() => setHighlightedOptionIdx(idx)}
                                onClick={() => {
                                  setService(opt);
                                  onChangeSelectedService(opt);
                                  setSelectOpen(false);
                                }}
                                className={`flex items-center justify-between px-4 py-2.5 font-body text-body-md cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-brand-orange/15 text-brand-orange font-semibold'
                                    : isFocused
                                    ? 'bg-light-surface-container-low dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface'
                                    : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface'
                                }`}
                              >
                                <span>{label}</span>
                                {isSelected && (
                                  <span className="material-symbols-outlined text-title-md text-brand-orange" aria-hidden="true">
                                    check
                                  </span>
                                )}
                              </li>
                            );
                          })}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Engagement Scope Selector (.amount-selection / .amount-item from script.js) */}
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Engagement Model
                  </span>
                  <div className="amount-selection grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {ENGAGEMENT_SCOPES.map((item) => {
                      const active = engagementScope === item.label;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setEngagementScope(item.label)}
                          className={`amount-item px-3 py-2.5 rounded-lg border font-body text-label-md transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                            active
                              ? 'active bg-brand-navy dark:bg-brand-orange text-white border-brand-navy dark:border-brand-orange'
                              : 'bg-light-surface-container-low dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:border-brand-orange'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Your Message
                  </span>
                  <textarea
                    rows={4}
                    required
                    name="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your business goals, timeline, and project requirements..."
                    className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant/70 focus:border-light-primary dark:focus:border-brand-gold focus:ring-2 focus:ring-light-primary-container dark:focus:ring-brand-gold/25 focus:outline-none"
                  />
                </label>

                {formError && (
                  <div
                    role="alert"
                    className="p-gutter-md rounded-md bg-light-secondary-container dark:bg-dark-secondary-container border border-warning text-light-on-secondary-container dark:text-dark-on-secondary-container font-body text-body-sm"
                  >
                    {formError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded bg-light-primary dark:bg-brand-gold text-light-on-primary dark:text-brand-navy font-body text-label-lg hover:bg-light-tertiary dark:hover:bg-brand-gold-soft disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-150 whitespace-nowrap cursor-pointer"
                    >
                      <span>{isSubmitting ? 'Sending...' : 'Submit Inquiry'}</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {isSubmitting ? 'hourglass_top' : 'send'}
                      </span>
                    </button>
                    {buildWhatsAppUrl() && (
                      <a
                        href={
                          buildWhatsAppUrl(
                            [
                              'Hello AB GLOBAL Team, I would like to enquire about your services.',
                              fullName.trim() ? `Name: ${fullName.trim()}` : null,
                              businessName.trim() ? `Business: ${businessName.trim()}` : null,
                              `Service: ${selectedServiceLabel}`,
                              `Engagement Model: ${engagementScope}`,
                              message.trim() ? `Message: ${message.trim()}` : null,
                            ]
                              .filter(Boolean)
                              .join('\n')
                          ) ?? '#contact'
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-brand-orange text-white font-body text-label-lg hover:bg-brand-navy transition-colors duration-150 whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          chat
                        </span>
                        <span>Enquire on WhatsApp</span>
                      </a>
                    )}
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Instant email confirmation &amp; WhatsApp follow-up ready.
                  </span>
                </div>

                {submittedSummary && (
                  <div
                    role="status"
                    className={`p-gutter-md rounded-md border font-body text-body-md flex flex-col gap-gutter-sm ${
                      submittedSummary.deliveryStatus === 'delivered'
                        ? 'bg-light-primary-container dark:bg-dark-primary-container border-light-primary dark:border-brand-gold text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'bg-light-secondary-container dark:bg-dark-secondary-container border-brand-orange text-light-on-secondary-container dark:text-dark-on-secondary-container'
                    }`}
                  >
                    <p>
                      Thank you, <strong>{submittedSummary.name}</strong>! Your{' '}
                      <strong>{submittedSummary.scope}</strong> inquiry for{' '}
                      <strong>{submittedSummary.service}</strong> has been prepared.{' '}
                      {submittedSummary.statusMessage}
                    </p>
                    {(submittedSummary.whatsappUrl || submittedSummary.mailtoUrl) && (
                      <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                        {submittedSummary.whatsappUrl && (
                          <a
                            href={submittedSummary.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-brand-orange text-white font-body text-label-md hover:bg-brand-navy transition-colors whitespace-nowrap"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              chat
                            </span>
                            <span>Continue on WhatsApp</span>
                          </a>
                        )}
                        {submittedSummary.mailtoUrl && (
                          <a
                            href={submittedSummary.mailtoUrl}
                            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-primary dark:border-brand-gold text-light-primary dark:text-brand-gold font-body text-label-md hover:bg-light-surface dark:hover:bg-dark-surface transition-colors whitespace-nowrap"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              mail
                            </span>
                            <span>Send via Email</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 12. BLOG / INSIGHTS */}
      <section
        id="blog"
        className="bg-light-surface dark:bg-dark-surface py-section-md"
      >
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg mb-gutter-lg">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <ScrubSubTitle
                text="Blog / Insights"
                className="font-mono text-mono-sm text-brand-orange dark:text-brand-gold uppercase"
              />
              <ScrubSplitHeading
                text="Ideas, Insights & Digital Trends."
                className="font-headline text-display-md-mobile lg:text-display-md text-brand-navy dark:text-dark-on-surface text-balance"
              />
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Explore useful insights, marketing strategies, business tips, branding ideas, and the latest digital trends to help your business stay ahead.
              </p>
            </div>
          </div>

          {/* 6 Blog Categories */}
          <div
            className="flex flex-wrap gap-gutter-sm mb-gutter-xl"
            role="tablist"
            aria-label="Filter insights by topic"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeBlogCategory === 'all'}
              onClick={() => setActiveBlogCategory('all')}
              className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                activeBlogCategory === 'all'
                  ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-brand-gold'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-brand-gold'
              }`}
            >
              All Topics
            </button>
            {BLOG_CATEGORIES.map((category) => {
              const isActive = activeBlogCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveBlogCategory(category)}
                  className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border border-brand-gold'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-brand-gold'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {filteredArticles.length > 0 ? (
            <motion.div layout className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <AnimatePresence mode="popLayout">
                {filteredArticles.map((article, idx) => (
                  <motion.article
                    key={article.id}
                    layout
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9, transition: { duration: 0.16 } }}
                    transition={{ duration: 0.3, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col justify-between gap-gutter-md p-gutter-lg rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-brand-gold/70 transition-colors duration-200"
                  >
                    <div className="flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-mono text-mono-sm text-light-secondary dark:text-brand-gold">
                          {article.tag}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {article.readTime}
                        </span>
                      </div>
                      <h3 className="font-headline text-title-lg text-brand-navy dark:text-dark-on-surface">
                        {article.title}
                      </h3>
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {article.excerpt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenArticle(article)}
                      className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-light-primary dark:text-brand-gold hover:text-light-secondary self-start cursor-pointer"
                    >
                      <span>Read Article</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        arrow_forward
                      </span>
                    </button>
                  </motion.article>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="p-gutter-xl rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant dark:border-dark-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-mono-sm text-light-secondary dark:text-brand-gold uppercase">
                  {activeBlogCategory}
                </span>
                <p className="font-headline text-title-lg text-brand-navy dark:text-dark-on-surface">
                  Upcoming Insights in {activeBlogCategory}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  New editorial guides on {activeBlogCategory} are scheduled for publication. Explore all published articles or reach out for tailored advice.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBlogCategory('all')}
                className="px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-brand-gold text-light-on-primary dark:text-brand-navy font-body text-label-md hover:bg-light-tertiary dark:hover:bg-brand-gold-soft cursor-pointer whitespace-nowrap shrink-0"
              >
                View All Articles
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
