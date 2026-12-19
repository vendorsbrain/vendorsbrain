import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Calendar, CheckCircle2, Lock, Mail, MessageCircle, Moon, Phone, Send, Sun } from 'lucide-react';
import { db } from '../firebase';
import { useApp } from '../context/AppContext';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/PageTransition';
import { buildWhatsAppUrl } from '../components/FloatingWhatsApp';
import { EMAIL_REGEX, PHONE_REGEX, safeHref, sanitizeText } from '../utils/sanitize';

const TIME_SLOTS = [
  'Tue · 10:00 AM EST',
  'Tue · 2:30 PM EST',
  'Wed · 11:00 AM EST',
  'Thu · 4:00 PM EST',
];

const BUDGET_OPTIONS = [
  '$5k – $15k',
  '$15k – $50k',
  '$50k – $150k+',
  'Monthly Retainer',
];

const EXTRA_SERVICE_OPTIONS = [
  'AI Automation',
  'LLM Chatbot Integration',
  'API & Workflow Integration',
  'Custom Web & App Development',
  'Digital Marketing',
  'Meta Ads',
  'Google Ads',
  'Graphic Design & Branding',
  'Video Production & Editing',
  'Influencer Marketing',
  'E-commerce Management',
  'Technical SEO & AI Search',
];

export default function ContactPage() {
  const { services, settings, theme, setTheme } = useApp();
  const [searchParams] = useSearchParams();

  const serviceOptions = useMemo(() => {
    const merged = [...services.map((s) => s.title), ...EXTRA_SERVICE_OPTIONS];
    return Array.from(new Set(merged));
  }, [services]);

  const initialService = searchParams.get('service') || serviceOptions[0] || 'AI Automation';
  const initialBudget = searchParams.get('budget') || BUDGET_OPTIONS[0];

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(
    serviceOptions.includes(initialService) ? initialService : serviceOptions[0],
  );
  const [budget, setBudget] = useState(
    BUDGET_OPTIONS.includes(initialBudget) ? initialBudget : BUDGET_OPTIONS[0],
  );
  const [message, setMessage] = useState('');
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  // Honeypot field for automated spam bots
  const [website, setWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [webhookNotice, setWebhookNotice] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const paramService = searchParams.get('service');
  const paramBudget = searchParams.get('budget');

  useEffect(() => {
    if (paramService && serviceOptions.includes(paramService)) {
      setService(paramService);
    }
  }, [paramService, serviceOptions]);

  useEffect(() => {
    if (paramBudget && BUDGET_OPTIONS.includes(paramBudget)) {
      setBudget(paramBudget);
    }
  }, [paramBudget]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setError(null);
    setWebhookNotice(null);

    const cleanName = sanitizeText(name, 120);
    const cleanCompany = sanitizeText(company, 140);
    const cleanEmail = sanitizeText(email, 180);
    const cleanPhone = sanitizeText(phone, 40);
    const cleanService = sanitizeText(service, 120);
    const cleanBudget = sanitizeText(budget, 80);
    const cleanMessage = sanitizeText(message, 4000);
    const cleanSlot = sanitizeText(preferredSlot, 80);

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (cleanPhone.length > 0 && !PHONE_REGEX.test(cleanPhone)) {
      setError('Please enter a valid phone number (7–25 digits, optional +, spaces, dashes, or parentheses).');
      return;
    }
    if (cleanMessage.length < 5) {
      setError('Please share a brief overview of your project details.');
      return;
    }

    // Silently accept honeypot-triggered spam without saving or forwarding
    if (website.trim().length > 0) {
      setSubmitted(true);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, 'leads'), {
        name: cleanName,
        company: cleanCompany,
        email: cleanEmail,
        phone: cleanPhone,
        service: cleanService,
        budget: cleanBudget,
        message: cleanMessage,
        preferredSlot: cleanSlot,
        status: 'New',
        webhookForwarded: false,
        sourcePage: '/contact',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Forward to server-side Zapier webhook route (non-blocking for user success)
      try {
        const res = await fetch('/api/leads/webhook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            leadId: docRef.id,
            name: cleanName,
            company: cleanCompany,
            email: cleanEmail,
            phone: cleanPhone,
            service: cleanService,
            budget: cleanBudget,
            message: cleanMessage,
            preferredSlot: cleanSlot,
            sourcePage: '/contact',
            website,
          }),
        });
        const data = (await res.json().catch(() => null)) as { forwarded?: boolean; reason?: string } | null;
        if (!res.ok || data?.reason === 'webhook_delivery_failed') {
          setWebhookNotice(
            'Your inquiry is safely saved, though instant automation notification was temporarily delayed.',
          );
        }
      } catch {
        setWebhookNotice(
          'Your inquiry is safely saved, though instant automation notification was temporarily delayed.',
        );
      }

      setSubmitted(true);
      setName('');
      setCompany('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      console.error('Lead submission error:', err);
      setError('We could not save your inquiry right now. Please try again or reach us directly on WhatsApp.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hi VendorsBrain! I'm interested in ${service} and would love to discuss a ${preferredSlot} consultation.`,
  );

  const inputClass =
    'px-4 py-3 rounded-xl bg-[#EEF0F8] dark:bg-[#07080F] border border-[#D4D6E4] dark:border-[#2F3038] text-[#0E1020] dark:text-[#EDEEF5] placeholder-[#4E5066] dark:placeholder-[#ABAAB5] font-body text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3DF5] dark:focus-visible:ring-[#7C5CFF] transition-colors';

  const labelClass =
    'font-mono text-xs font-medium tracking-wide text-[#0E1020] dark:text-[#EDEEF5]';

  return (
    <PageTransition>
      <SeoHead
        title={`Contact & Consultation Booking | ${settings.brandName}`}
        description="Book a free 20-minute AI and digital growth consultation with VendorsBrain. Engineering and strategy leads respond within 24 hours."
      />

      {/* Contextual utility bar matching Stitch design with Light/Dark preview toggle */}
      <div className="border-b border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF]/70 dark:bg-[#0E1020]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="inline-flex items-center gap-2 font-mono text-[#006B7D] dark:text-[#22D3EE]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Encrypted enterprise inquiry</span>
          </span>
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#EEF0F8] dark:bg-[#161932] border border-[#D4D6E4] dark:border-[#2F3038]">
              <button
                type="button"
                onClick={() => setTheme('light')}
                aria-pressed={theme === 'light'}
                className={`inline-flex items-center gap-1 min-h-[44px] md:min-h-0 px-3 md:px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  theme === 'light'
                    ? 'bg-[#FFFFFF] text-[#0E1020] shadow-sm'
                    : 'text-[#4E5066] dark:text-[#ABAAB5]'
                }`}
              >
                <Sun className="w-3 h-3" aria-hidden="true" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                aria-pressed={theme === 'dark'}
                className={`inline-flex items-center gap-1 min-h-[44px] md:min-h-0 px-3 md:px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                  theme === 'dark'
                    ? 'bg-[#0E1020] text-[#EDEEF5] shadow-sm'
                    : 'text-[#4E5066] dark:text-[#ABAAB5]'
                }`}
              >
                <Moon className="w-3 h-3" aria-hidden="true" />
                <span>Dark</span>
              </button>
            </div>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EEF0F8] dark:bg-[#161932] border border-[#D4D6E4] dark:border-[#2F3038] text-[#0E1020] dark:text-[#EDEEF5] font-mono text-xs hover:border-[#006B7D] dark:hover:border-[#22D3EE] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#006B7D] dark:text-[#22D3EE]" aria-hidden="true" />
              <span>WhatsApp Direct</span>
            </a>
          </div>
        </div>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Smart Inquiry Form */}
        <div className="lg:col-span-7 glass-panel border border-[#D4D6E4] dark:border-[#2F3038] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-xs text-[#006B7D] dark:text-[#22D3EE]">
              Start a conversation
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-semibold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
              Book your free AI &amp; growth consultation.
            </h1>
            <p className="text-sm sm:text-base text-[#4E5066] dark:text-[#ABAAB5]">
              Tell us about your goals. Our engineering and strategy leads respond within 24 hours.
            </p>
          </div>

          {submitted ? (
            <div
              role="status"
              className="p-6 rounded-xl bg-[#EEF0F8] dark:bg-[#161932] border border-[#006B7D] dark:border-[#22D3EE] flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <CheckCircle2 className="w-9 h-9 text-[#006B7D] dark:text-[#B6FF3B] shrink-0" aria-hidden="true" />
              <div className="space-y-1 flex-1">
                <h2 className="font-display text-xl font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                  We&apos;ll reply within 24 hrs.
                </h2>
                <p className="text-sm text-[#4E5066] dark:text-[#ABAAB5]">
                  Your inquiry and preferred slot ({preferredSlot}) have been saved and routed to our solutions team.
                </p>
                {webhookNotice && (
                  <p className="text-xs text-[#4E5066] dark:text-[#ABAAB5]">{webhookNotice}</p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setWebhookNotice(null);
                  }}
                  className="mt-3 text-xs font-medium text-[#5B3DF5] dark:text-[#22D3EE] hover:underline cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Honeypot field — hidden from humans */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="f-website">Website</label>
                <input
                  id="f-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="f-name" className={labelClass}>
                  Full Name *
                </label>
                <input
                  id="f-name"
                  type="text"
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="f-biz" className={labelClass}>
                  Business / Enterprise
                </label>
                <input
                  id="f-biz"
                  type="text"
                  maxLength={140}
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Kestrel Logistics"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="f-email" className={labelClass}>
                  Work Email *
                </label>
                <input
                  id="f-email"
                  type="email"
                  required
                  maxLength={180}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@enterprise.com"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="f-phone" className={labelClass}>
                  Phone / WhatsApp
                </label>
                <input
                  id="f-phone"
                  type="tel"
                  maxLength={40}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 234-8910"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="f-service" className={labelClass}>
                  Service Required
                </label>
                <select
                  id="f-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className={inputClass}
                >
                  {serviceOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="f-budget" className={labelClass}>
                  Estimated Budget
                </label>
                <select
                  id="f-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className={inputClass}
                >
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2 flex flex-col gap-2">
                <label htmlFor="f-msg" className={labelClass}>
                  Project Details *
                </label>
                <textarea
                  id="f-msg"
                  rows={4}
                  required
                  maxLength={4000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your current stack, goals, and target launch date..."
                  className={inputClass}
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="md:col-span-2 px-4 py-3 rounded-xl border border-[#FF5449]/60 bg-[#FF5449]/10 text-sm text-[#B42318] dark:text-[#FF7A70]"
                >
                  {error}
                </div>
              )}

              <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#B6FF3B] text-[#121F00] font-mono text-sm font-medium hover:bg-[#95DA03] disabled:opacity-55 transition-colors cursor-pointer"
                >
                  <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="font-mono text-xs text-[#4E5066] dark:text-[#ABAAB5]">
                  Instant email + WhatsApp notification enabled
                </span>
              </div>
            </form>
          )}
        </div>

        {/* Right: Booking Calendar + WhatsApp Card */}
        <aside className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass-panel border border-[#D4D6E4] dark:border-[#2F3038] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[#D4D6E4] dark:border-[#2F3038] pb-4">
              <div>
                <span className="font-mono text-xs text-[#006B7D] dark:text-[#22D3EE]">
                  Discovery call
                </span>
                <h2 className="font-display text-2xl font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                  Pick a 20-min slot
                </h2>
              </div>
              <Calendar className="w-6 h-6 text-[#006B7D] dark:text-[#22D3EE]" aria-hidden="true" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Preferred discovery call slot">
              {TIME_SLOTS.map((slot) => {
                const selected = preferredSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPreferredSlot(slot)}
                    className={`px-4 py-3 rounded-xl font-mono text-xs border transition-colors cursor-pointer text-center ${
                      selected
                        ? 'bg-[#ECE8FF] dark:bg-[#31009A]/60 border-[#5B3DF5] dark:border-[#7C5CFF] text-[#280085] dark:text-[#E6DEFF] font-medium'
                        : 'bg-[#EEF0F8] dark:bg-[#07080F] border-[#D4D6E4] dark:border-[#2F3038] text-[#0E1020] dark:text-[#EDEEF5] hover:border-[#006B7D] dark:hover:border-[#22D3EE]'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>

            <p className="text-sm text-[#4E5066] dark:text-[#ABAAB5]">
              Includes technical architecture review and budget estimate.
            </p>
          </div>

          <div className="glass-panel border border-[#D4D6E4] dark:border-[#2F3038] rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-4">
            <span className="font-mono text-xs text-[#5B3DF5] dark:text-[#A48BFF]">
              Instant executive line
            </span>
            <h3 className="font-display text-xl font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
              Prefer WhatsApp?
            </h3>
            <p className="text-sm text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
              Message our solutions architect directly for quick scoping or urgent campaign launches.
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#EEF0F8] dark:bg-[#161932] border border-[#D4D6E4] dark:border-[#2F3038] font-mono text-sm font-medium text-[#0E1020] dark:text-[#EDEEF5] hover:border-[#006B7D] dark:hover:border-[#22D3EE] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#006B7D] dark:text-[#22D3EE]" aria-hidden="true" />
              <span>Open WhatsApp Chat</span>
            </a>
            {(settings.contactPhone?.trim() || settings.contactEmail) && (
              <div className="pt-3 border-t border-[#D4D6E4] dark:border-[#2F3038] flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-mono text-[#4E5066] dark:text-[#ABAAB5]">
                {settings.contactPhone?.trim() && (
                  <a
                    href={safeHref(`tel:${settings.contactPhone.replace(/[^+\d]/g, '')}`)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 text-[#0E1020] dark:text-[#EDEEF5] hover:text-[#5B3DF5] dark:hover:text-[#22D3EE] underline underline-offset-4 transition-colors tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#5B3DF5] dark:text-[#A48BFF] shrink-0" aria-hidden="true" />
                    <span>{settings.contactPhone}</span>
                  </a>
                )}
                {settings.contactEmail && (
                  <a
                    href={safeHref(`mailto:${settings.contactEmail}`)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 text-[#0E1020] dark:text-[#EDEEF5] hover:text-[#5B3DF5] dark:hover:text-[#22D3EE] underline underline-offset-4 transition-colors break-all"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#5B3DF5] dark:text-[#A48BFF] shrink-0" aria-hidden="true" />
                    <span>{settings.contactEmail}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </aside>
      </section>
    </PageTransition>
  );
}
