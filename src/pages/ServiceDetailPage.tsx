import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { db } from '../firebase';
import { useApp } from '../context/AppContext';
import type { ServiceItem } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/PageTransition';
import { ServiceIcon } from '../components/ServiceIcon';
import { SmartImage } from '../components/SmartImage';
import { FaqAccordion } from '../components/FaqAccordion';

export default function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { services, portfolio, faqs, settings, publicLoading } = useApp();
  const [service, setService] = useState<ServiceItem | null>(
    () => services.find((s) => s.slug === slug) || null,
  );
  const [loading, setLoading] = useState(!service);

  useEffect(() => {
    const local = services.find((s) => s.slug === slug);
    if (local) {
      setService(local);
      setLoading(false);
    } else {
      setService(null);
      setLoading(Boolean(slug));
    }
    if (!slug) {
      setLoading(false);
      return;
    }
    let active = true;
    (async () => {
      try {
        const q = query(
          collection(db, 'services'),
          where('published', '==', true),
          limit(50),
        );
        const snap = await getDocs(q);
        const match = snap.docs.find((d) => d.data().slug === slug);
        if (active && match) {
          setService({ id: match.id, ...(match.data() as Omit<ServiceItem, 'id'>) });
        }
      } catch {
        // retain local fallback if Firestore unavailable
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug, services]);

  if (!service && (loading || publicLoading)) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-28 text-center text-sm text-[#4E5066] dark:text-[#ABAAB5]">
        Loading service details...
      </div>
    );
  }

  if (!service) {
    return (
      <PageTransition>
        <div className="max-w-3xl mx-auto px-6 py-28 text-center">
          <h1 className="font-display text-3xl font-bold text-[#0E1020] dark:text-[#EDEEF5]">
            Service not found
          </h1>
          <p className="mt-3 text-sm text-[#4E5066] dark:text-[#ABAAB5]">
            The capability you requested may have moved or been unpublished.
          </p>
          <Link
            to="/"
            className="mt-7 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to home</span>
          </Link>
        </div>
      </PageTransition>
    );
  }

  const relatedCase =
    portfolio.find((p) => p.category.toLowerCase().includes(service.title.split(' ')[0].toLowerCase())) ||
    portfolio[0];
  const otherServices = services.filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <PageTransition>
      <SeoHead
        title={service.seoTitle || `${service.title} | ${settings.brandName}`}
        description={service.seoDescription || service.shortDescription}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          description: service.shortDescription,
          provider: { '@type': 'Organization', name: settings.brandName },
        }}
      />

      <section className="pt-16 pb-20 border-b border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5] mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All services</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-2.5 text-xs font-mono text-[#5B3DF5] dark:text-[#22D3EE] mb-4">
                <ServiceIcon name={service.icon} className="w-4 h-4" />
                <span>{service.category}</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
                {service.title}
              </h1>
              <p className="mt-5 text-lg sm:text-xl text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed max-w-2xl">
                {service.tagline || service.shortDescription}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={`/contact?service=${encodeURIComponent(service.title)}`}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm font-semibold hover:bg-[#95DA03] transition-colors"
                >
                  <span>Scope a {service.title} project</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <aside className="lg:col-span-4 rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] p-6 space-y-5">
              <div>
                <p className="font-mono text-xs text-[#4E5066] dark:text-[#ABAAB5]">Typical timeline</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                  {service.timeline || '3–6 weeks'}
                </p>
              </div>
              <div className="pt-4 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
                <p className="font-mono text-xs text-[#4E5066] dark:text-[#ABAAB5]">Starting investment</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#0E1020] dark:text-[#EDEEF5] tabular-nums">
                  {service.startingPrice || 'Custom quote'}
                </p>
              </div>
              <div className="pt-4 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
                <p className="font-mono text-xs text-[#4E5066] dark:text-[#ABAAB5]">Stack &amp; tooling</p>
                <p className="mt-2 text-sm text-[#0E1020] dark:text-[#EDEEF5] leading-relaxed">
                  {service.techStack.join(' · ')}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
              How we architect it
            </h2>
            <div className="space-y-4 text-base text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
              {service.fullDescription.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {service.outcomes && service.outcomes.length > 0 && (
              <div className="pt-6 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
                <h3 className="font-display text-xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-4">
                  Target commercial outcomes
                </h3>
                <ul className="space-y-3 text-sm sm:text-base text-[#0E1020] dark:text-[#EDEEF5]">
                  {service.outcomes.map((out) => (
                    <li key={out} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 mt-1 shrink-0 text-[#5B3DF5] dark:text-[#B6FF3B]" />
                      <span>{out}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] p-7">
              <h2 className="font-display text-xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-5">
                What is included
              </h2>
              <ul className="space-y-3.5 text-sm text-[#0E1020] dark:text-[#EDEEF5]">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 mt-0.5 shrink-0 text-[#5B3DF5] dark:text-[#22D3EE]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {relatedCase && (
        <section className="py-16 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-4">Related proof</p>
            <Link
              to={`/portfolio/${relatedCase.slug}`}
              className="group rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] overflow-hidden grid grid-cols-1 lg:grid-cols-12 hover:border-[#7C5CFF] transition-colors"
            >
              <div className="lg:col-span-5 aspect-[16/9] lg:aspect-auto">
                <SmartImage src={relatedCase.coverImage} alt={relatedCase.title} className="w-full h-full object-cover" />
              </div>
              <div className="lg:col-span-7 p-8 flex flex-col justify-center gap-3">
                <p className="text-xs font-mono text-[#4E5066] dark:text-[#ABAAB5]">
                  {relatedCase.client} · {relatedCase.primaryMetric}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] group-hover:text-[#5B3DF5] dark:group-hover:text-[#B6FF3B] transition-colors">
                  {relatedCase.title}
                </h3>
                <p className="text-sm text-[#4E5066] dark:text-[#ABAAB5]">{relatedCase.summary}</p>
              </div>
            </Link>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="py-16 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-6">
              Common questions
            </h2>
            <FaqAccordion items={faqs.slice(0, 4)} />
          </div>
        </section>
      )}

      <section className="py-16 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-6">
            Explore other capabilities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {otherServices.map((s) => (
              <Link
                key={s.id}
                to={`/services/${s.slug}`}
                className="rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] p-6 hover:border-[#7C5CFF] transition-colors"
              >
                <p className="font-display text-base font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                  {s.title}
                </p>
                <p className="mt-2 text-xs text-[#4E5066] dark:text-[#ABAAB5] line-clamp-2">
                  {s.shortDescription}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
