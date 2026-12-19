import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_SITE_SETTINGS, ENGAGEMENT_MODELS, PROCESS_STEPS } from '../data/seedData';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/PageTransition';
import { NeuralCanvas } from '../components/NeuralCanvas';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { ServiceIcon } from '../components/ServiceIcon';
import { ChatbotDemo } from '../components/ChatbotDemo';
import { SmartImage } from '../components/SmartImage';
import { SocialFeedSection } from '../components/SocialFeedSection';
import { FaqAccordion } from '../components/FaqAccordion';

const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.36, ease: [0.16, 1, 0.3, 1] as const },
};

export default function HomePage() {
  const { services, portfolio, posts, testimonials, faqs, settings } = useApp();

  const featuredCases = useMemo(() => {
    const featured = portfolio.filter((p) => p.featured && p.mediaType === 'image');
    return (featured.length >= 3 ? featured : portfolio).slice(0, 3);
  }, [portfolio]);

  const latestPosts = useMemo(() => posts.slice(0, 3), [posts]);

  const homeJsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: settings.brandName,
        description: settings.seoDescription,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.slice(0, 6).map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      },
    ],
    [faqs, settings.brandName, settings.seoDescription],
  );

  const heroStats = settings.heroStats || DEFAULT_SITE_SETTINGS.heroStats || [];
  const trustedBy = settings.trustedBy || DEFAULT_SITE_SETTINGS.trustedBy || [];

  return (
    <PageTransition>
      <SeoHead
        title={settings.seoTitle}
        description={settings.seoDescription}
        image={settings.ogImage}
        jsonLd={homeJsonLd}
      />

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#F7F8FC] dark:bg-[#07080F]">
        <NeuralCanvas />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_65%_55%_at_50%_20%,rgba(124,92,255,0.16),transparent_70%)] dark:bg-[radial-gradient(ellipse_65%_55%_at_50%_18%,rgba(124,92,255,0.22),transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 pointer-events-none bg-gradient-to-t from-[#F7F8FC] dark:from-[#07080F] to-transparent"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 md:pt-32 md:pb-28">
          <div className="max-w-4xl">
            <p className="font-mono text-xs sm:text-sm text-[#5B3DF5] dark:text-[#22D3EE] mb-5">
              AI solutions &amp; digital agency
            </p>
            <h1 className="font-display text-[clamp(2.5rem,5.4vw,4.5rem)] leading-[1.06] font-bold tracking-[-0.03em] break-words text-[#0E1020] dark:text-[#EDEEF5]">
              {settings.heroHeadline}
            </h1>
            <p className="mt-6 text-base sm:text-lg md:text-xl text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed max-w-2xl">
              {settings.heroSubheadline}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-5">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 sm:px-7 py-3.5 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm sm:text-base font-semibold hover:bg-[#95DA03] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080F]"
              >
                <span>{settings.heroCtaLabel || 'Book a Free Consultation'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-1.5 text-sm sm:text-base font-medium text-[#0E1020] dark:text-[#EDEEF5] hover:text-[#5B3DF5] dark:hover:text-[#22D3EE] transition-colors whitespace-nowrap"
              >
                <span>Explore case studies</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 4-column animated counter strip */}
          <div className="mt-20 pt-10 border-t border-[#D4D6E4]/80 dark:border-[#2F3038]/80 grid grid-cols-2 lg:grid-cols-4 gap-8">
            {heroStats.slice(0, 4).map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
                  <AnimatedCounter
                    value={Number(stat.value)}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    decimals={stat.decimals ?? 0}
                  />
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-[#4E5066] dark:text-[#ABAAB5]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Trusted-By Strip */}
      <section className="py-12 border-y border-[#D4D6E4]/70 dark:border-[#2F3038]/70 bg-[#FFFFFF]/60 dark:bg-[#0E1020]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-mono text-[#4E5066] dark:text-[#ABAAB5] mb-6 text-center md:text-left">
            Trusted by operations and growth teams at
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 items-center">
            {trustedBy.slice(0, 6).map((company) => (
              <p
                key={company}
                className="font-display text-sm sm:text-base font-semibold tracking-tight text-[#4E5066]/80 dark:text-[#ABAAB5]/75 hover:text-[#0E1020] dark:hover:text-[#EDEEF5] transition-colors text-center md:text-left"
              >
                {company}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Services Bento Grid */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...reveal} className="max-w-2xl mb-14">
            <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">
              Core capabilities
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
              Six integrated practices from autonomous workflows to demand capture.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
            {services.slice(0, 6).map((service, idx) => {
              const spanClass =
                idx === 0
                  ? 'lg:col-span-7'
                  : idx === 1
                    ? 'lg:col-span-5'
                    : idx === 2
                      ? 'lg:col-span-4'
                      : idx === 3
                        ? 'lg:col-span-4'
                        : idx === 4
                          ? 'lg:col-span-4'
                          : 'lg:col-span-12';

              return (
                <motion.div
                  key={service.id}
                  {...reveal}
                  transition={{ duration: 0.34, delay: Math.min(idx * 0.04, 0.2), ease: [0.16, 1, 0.3, 1] }}
                  className={spanClass}
                >
                  <Link
                    to={`/services/${service.slug}`}
                    className={`group gradient-border-card glass-panel rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] p-7 sm:p-8 h-full flex ${
                      idx === 5 ? 'flex-col lg:flex-row lg:items-center lg:justify-between gap-6' : 'flex-col justify-between gap-8'
                    } hover:-translate-y-0.5 transition-transform duration-200`}
                  >
                    <div className={idx === 5 ? 'max-w-2xl' : ''}>
                      <div className="flex items-center justify-between gap-4 mb-5">
                        <span className="font-mono text-xs text-[#4E5066] dark:text-[#ABAAB5] tabular-nums">
                          {String(idx + 1).padStart(2, '0')} · {service.category}
                        </span>
                        <ServiceIcon
                          name={service.icon}
                          className="w-5 h-5 text-[#5B3DF5] dark:text-[#22D3EE]"
                        />
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] group-hover:text-[#5B3DF5] dark:group-hover:text-[#B6FF3B] transition-colors">
                        {service.title}
                      </h3>
                      <p className="mt-3 text-sm sm:text-base text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
                        {service.shortDescription}
                      </p>
                      {(idx === 0 || idx === 5) && service.deliverables.length > 0 && (
                        <p className="mt-4 text-xs text-[#4E5066] dark:text-[#ABAAB5]">
                          {service.deliverables.slice(0, 3).join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#D4D6E4]/60 dark:border-[#2F3038]/60 text-xs font-medium text-[#0E1020] dark:text-[#EDEEF5]">
                      <span className="font-mono text-[#4E5066] dark:text-[#ABAAB5]">
                        {service.timeline || '2–6 weeks'}
                      </span>
                      <span className="inline-flex items-center gap-1 group-hover:text-[#5B3DF5] dark:group-hover:text-[#B6FF3B] whitespace-nowrap">
                        <span>View details</span>
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Interactive Chatbot Demo */}
      <ChatbotDemo />

      {/* 5. Process Timeline */}
      <section className="py-24 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70 bg-[#FFFFFF]/50 dark:bg-[#0E1020]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...reveal} className="max-w-2xl mb-14">
            <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">
              How we work
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
              From architecture audit to live production in focused weekly sprints.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((step, idx) => (
              <motion.div
                key={step.number}
                {...reveal}
                transition={{ duration: 0.32, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="relative pt-6 border-t border-[#D4D6E4] dark:border-[#2F3038]"
              >
                <div className="flex items-center justify-between text-xs font-mono mb-4">
                  <span className="text-[#5B3DF5] dark:text-[#B6FF3B]">{step.number}.</span>
                  <span className="text-[#4E5066] dark:text-[#ABAAB5]">{step.duration}</span>
                </div>
                <h3 className="font-display text-lg font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Featured Case Studies */}
      <section className="py-24 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">
                Selected work
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
                Verified commercial results across logistics, fintech, and retail.
              </h2>
            </div>
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B3DF5] dark:text-[#22D3EE] hover:underline whitespace-nowrap shrink-0"
            >
              <span>View all portfolio</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {featuredCases.map((item, idx) => (
              <motion.div
                key={item.id}
                {...reveal}
                transition={{ duration: 0.34, delay: idx * 0.05 }}
                className={idx === 0 ? 'lg:col-span-12' : 'lg:col-span-6'}
              >
                <Link
                  to={`/portfolio/${item.slug}`}
                  className={`group rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] overflow-hidden grid ${
                    idx === 0 ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
                  } h-full hover:border-[#7C5CFF] dark:hover:border-[#22D3EE]/70 transition-colors`}
                >
                  <div
                    className={`overflow-hidden bg-[#0A0C18] ${
                      idx === 0 ? 'lg:col-span-7 aspect-[16/9] lg:aspect-auto lg:h-full' : 'aspect-[16/9]'
                    }`}
                  >
                    <SmartImage
                      src={item.coverImage}
                      alt={item.title}
                      fallbackTitle={item.client}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div
                    className={`p-7 sm:p-8 flex flex-col justify-between gap-6 ${
                      idx === 0 ? 'lg:col-span-5' : ''
                    }`}
                  >
                    <div>
                      <p className="text-xs font-mono text-[#4E5066] dark:text-[#ABAAB5]">
                        {item.client} · {item.category}
                      </p>
                      <h3 className="mt-3 font-display text-xl sm:text-2xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] group-hover:text-[#5B3DF5] dark:group-hover:text-[#B6FF3B] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-sm text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70 flex items-center justify-between gap-4">
                      <span className="font-mono text-xs sm:text-sm font-medium text-[#5B3DF5] dark:text-[#B6FF3B] tabular-nums">
                        {item.primaryMetric}
                      </span>
                      <ArrowUpRight className="w-4 h-4 shrink-0 text-[#4E5066] dark:text-[#ABAAB5] group-hover:text-[#0E1020] dark:group-hover:text-[#EDEEF5]" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Testimonials */}
      <section className="py-24 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70 bg-[#FFFFFF]/50 dark:bg-[#0E1020]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...reveal} className="max-w-2xl mb-14">
            <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">
              Client perspective
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
              What leadership teams say after launch.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {testimonials.slice(0, 4).map((t, idx) => (
              <motion.blockquote
                key={t.id}
                {...reveal}
                transition={{ duration: 0.32, delay: idx * 0.05 }}
                className="rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] p-7 sm:p-8 flex flex-col justify-between gap-6"
              >
                <p className="text-base text-[#0E1020] dark:text-[#EDEEF5] leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <footer className="pt-4 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70 flex flex-wrap items-baseline justify-between gap-3">
                  <div>
                    <cite className="not-italic font-display text-sm font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                      {t.author}
                    </cite>
                    <p className="text-xs text-[#4E5066] dark:text-[#ABAAB5]">
                      {t.role} · {t.company}
                    </p>
                  </div>
                  {t.outcomeMetric && (
                    <span className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] tabular-nums">
                      {t.outcomeMetric}
                    </span>
                  )}
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Engagement Models */}
      <section className="py-24 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...reveal} className="max-w-2xl mb-14">
            <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">
              Engagement models
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
              Clear scoping built around your growth stage.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {ENGAGEMENT_MODELS.map((model) => (
              <div
                key={model.id}
                className={`rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-8 border ${
                  model.highlighted
                    ? 'border-[#5B3DF5] dark:border-[#7C5CFF] bg-[#ECE8FF]/45 dark:bg-[#161932]/85'
                    : 'border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020]'
                }`}
              >
                <div>
                  <p className="text-xs font-mono text-[#4E5066] dark:text-[#ABAAB5]">
                    {model.audience}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                    {model.name}
                  </h3>
                  <p className="mt-4 font-display text-3xl font-bold text-[#0E1020] dark:text-[#EDEEF5] tabular-nums">
                    {model.price}
                  </p>
                  <p className="text-xs text-[#4E5066] dark:text-[#ABAAB5] mt-1">{model.cadence}</p>
                  <p className="mt-4 text-sm text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
                    {model.description}
                  </p>
                  <ul className="mt-6 space-y-3 text-sm text-[#0E1020] dark:text-[#EDEEF5]">
                    {model.items.map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 mt-0.5 shrink-0 text-[#5B3DF5] dark:text-[#B6FF3B]" aria-hidden="true" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/contact?budget=${encodeURIComponent(model.budgetParam)}`}
                  className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold transition-colors ${
                    model.highlighted
                      ? 'bg-[#B6FF3B] text-[#121F00] hover:bg-[#95DA03]'
                      : 'border border-[#D4D6E4] dark:border-[#2F3038] text-[#0E1020] dark:text-[#EDEEF5] hover:border-[#5B3DF5] dark:hover:border-[#22D3EE]'
                  }`}
                >
                  <span>Start a conversation</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Latest Blog Posts */}
      <section className="py-24 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70 bg-[#FFFFFF]/50 dark:bg-[#0E1020]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">
                Insights &amp; playbooks
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
                Latest from the engineering desk.
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5B3DF5] dark:text-[#22D3EE] hover:underline whitespace-nowrap shrink-0"
            >
              <span>Read all articles</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestPosts.map((post, idx) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="group rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] overflow-hidden flex flex-col hover:border-[#7C5CFF] dark:hover:border-[#22D3EE]/70 transition-colors"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#0A0C18]">
                  <SmartImage
                    src={post.coverImage}
                    alt={post.title}
                    fallbackTitle={post.category}
                    accent={idx === 1 ? 'cyan' : idx === 2 ? 'lime' : 'violet'}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#4E5066] dark:text-[#ABAAB5]">
                      {post.category} · {post.publishedDate || 'Recent'} · {post.readTime}
                    </p>
                    <h3 className="mt-2.5 font-display text-lg font-semibold text-[#0E1020] dark:text-[#EDEEF5] group-hover:text-[#5B3DF5] dark:group-hover:text-[#B6FF3B] transition-colors">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#4E5066] dark:text-[#ABAAB5] line-clamp-2 leading-relaxed">
                      {post.excerpt}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-[#0E1020] dark:text-[#EDEEF5] inline-flex items-center gap-1">
                    <span>Read article</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Social Feed Section (Instagram / LinkedIn) */}
      <SocialFeedSection />

      {/* 11. FAQ Preview */}
      {faqs.length > 0 && (
        <section className="py-24 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">
                Frequently asked questions
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
                Straight answers on timelines, ownership, and security.
              </h2>
            </div>
            <FaqAccordion items={faqs.slice(0, 6)} />
          </div>
        </section>
      )}

      {/* 12. Final CTA */}
      <section className="py-24 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#0E1020] px-8 py-16 sm:px-14 sm:py-20 text-center">
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_70%_70%_at_50%_0%,rgba(124,92,255,0.32),transparent_70%)]"
            />
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#EDEEF5]">
                {settings.finalCtaHeadline || 'Ready to give your operations an intelligent edge?'}
              </h2>
              <p className="mt-5 text-base sm:text-lg text-[#ABAAB5] leading-relaxed">
                {settings.finalCtaSubheadline ||
                  'Schedule a 20-minute architecture and growth call. You leave with a concrete workflow map, timeline, and budget range.'}
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm sm:text-base font-semibold hover:bg-[#95DA03] transition-colors whitespace-nowrap"
                >
                  <span>Book your free consultation</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
