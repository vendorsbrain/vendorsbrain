import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import { db } from '../firebase';
import { useApp } from '../context/AppContext';
import type { PortfolioItem } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/PageTransition';
import { SmartImage } from '../components/SmartImage';
import { LightboxModal, type LightboxEntry } from '../components/LightboxModal';

export default function CaseStudyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { portfolio, settings, publicLoading } = useApp();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [remoteItem, setRemoteItem] = useState<PortfolioItem | null>(null);
  const [fetching, setFetching] = useState(false);

  const localItem = portfolio.find((p) => p.slug === slug);
  const item = localItem || (remoteItem?.slug === slug ? remoteItem : undefined);

  useEffect(() => {
    setLightboxIndex(null);
    if (localItem || !slug) {
      setFetching(false);
      return;
    }
    let active = true;
    setFetching(true);
    (async () => {
      try {
        const q = query(collection(db, 'portfolio'), where('published', '==', true), limit(50));
        const snap = await getDocs(q);
        const match = snap.docs.find((d) => d.data().slug === slug);
        if (active) {
          setRemoteItem(match ? { id: match.id, ...(match.data() as Omit<PortfolioItem, 'id'>) } : null);
        }
      } catch {
        if (active) setRemoteItem(null);
      } finally {
        if (active) setFetching(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug, localItem]);

  const lightboxItems: LightboxEntry[] = useMemo(() => {
    if (!item) return [];
    if (item.mediaType === 'video') {
      return [
        {
          title: item.title,
          subtitle: `${item.client} · ${item.category}`,
          mediaType: 'video',
          imageUrl: item.coverImage,
          videoUrl: item.videoUrl,
          duration: item.videoDuration,
        },
      ];
    }
    const urls = item.gallery && item.gallery.length > 0 ? item.gallery : [item.coverImage];
    return urls.map((url, idx) => ({
      title: `${item.title} (${idx + 1})`,
      subtitle: `${item.client} · ${item.category}`,
      mediaType: 'image',
      imageUrl: url,
    }));
  }, [item]);

  if (!item && (publicLoading || fetching)) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-28 text-center text-sm text-[#4E5066] dark:text-[#ABAAB5]">
        Loading case study...
      </div>
    );
  }

  if (!item) {
    return (
      <PageTransition>
        <div className="max-w-3xl mx-auto px-6 py-28 text-center">
          <h1 className="font-display text-3xl font-bold text-[#0E1020] dark:text-[#EDEEF5]">
            Case study not found
          </h1>
          <Link
            to="/portfolio"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to portfolio</span>
          </Link>
        </div>
      </PageTransition>
    );
  }

  const currentIdx = portfolio.findIndex((p) => p.id === item.id);
  const nextItem =
    portfolio.length > 1 && currentIdx >= 0 ? portfolio[(currentIdx + 1) % portfolio.length] : undefined;

  return (
    <PageTransition>
      <SeoHead
        title={`${item.title} — ${item.client} | ${settings.brandName}`}
        description={item.summary}
        image={item.coverImage}
      />

      <article className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5] mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All case studies</span>
          </Link>

          <p className="text-xs font-mono text-[#5B3DF5] dark:text-[#22D3EE]">
            {item.client} · {item.category}
            {item.industry ? ` · ${item.industry}` : ''}
            {item.timeline ? ` · ${item.timeline}` : ''}
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0E1020] dark:text-[#EDEEF5] max-w-4xl">
            {item.title}
          </h1>
          <p className="mt-5 text-lg text-[#4E5066] dark:text-[#ABAAB5] max-w-3xl leading-relaxed">
            {item.summary}
          </p>

          {/* Hero visual */}
          <div className="mt-10 relative rounded-2xl overflow-hidden border border-[#D4D6E4] dark:border-[#2F3038] aspect-[16/9] bg-[#0A0C18]">
            <SmartImage
              src={item.coverImage}
              alt={item.title}
              loading="eager"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              aria-label={item.mediaType === 'video' ? 'Play video showcase' : 'Expand case study image'}
              className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/30 transition-colors cursor-pointer"
            >
              {item.mediaType === 'video' && (
                <span className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#B6FF3B] text-[#121F00] shadow-2xl">
                  <Play className="w-7 h-7 ml-0.5 fill-current" />
                </span>
              )}
            </button>
          </div>

          {/* Metrics strip */}
          {item.metrics && item.metrics.length > 0 && (
            <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-y border-[#D4D6E4] dark:border-[#2F3038]">
              {item.metrics.map((m) => (
                <div key={m.label}>
                  <p className="font-display text-3xl font-bold text-[#0E1020] dark:text-[#B6FF3B] tabular-nums">
                    {m.value}
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-[#4E5066] dark:text-[#ABAAB5]">{m.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Narrative */}
          <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 space-y-10">
              {item.challenge && (
                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-3">
                    01. The Challenge
                  </h2>
                  <p className="text-base text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
                    {item.challenge}
                  </p>
                </section>
              )}
              {item.solution && (
                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-3">
                    02. The Architecture &amp; Approach
                  </h2>
                  <p className="text-base text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
                    {item.solution}
                  </p>
                </section>
              )}
              {item.outcome && (
                <section>
                  <h2 className="font-display text-2xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-3">
                    03. Verified Outcome
                  </h2>
                  <p className="text-base text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
                    {item.outcome}
                  </p>
                </section>
              )}
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] p-6 space-y-4">
                <h3 className="font-display text-base font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                  Project snapshot
                </h3>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#4E5066] dark:text-[#ABAAB5]">Client</dt>
                    <dd className="font-medium text-[#0E1020] dark:text-[#EDEEF5] text-right">{item.client}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#4E5066] dark:text-[#ABAAB5]">Discipline</dt>
                    <dd className="font-medium text-[#0E1020] dark:text-[#EDEEF5] text-right">{item.category}</dd>
                  </div>
                  {item.timeline && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#4E5066] dark:text-[#ABAAB5]">Timeline</dt>
                      <dd className="font-medium text-[#0E1020] dark:text-[#EDEEF5] text-right">{item.timeline}</dd>
                    </div>
                  )}
                </dl>
                {item.tags && item.tags.length > 0 && (
                  <p className="pt-3 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70 text-xs text-[#4E5066] dark:text-[#ABAAB5]">
                    {item.tags.join(' · ')}
                  </p>
                )}
                <Link
                  to={`/contact?service=${encodeURIComponent(item.category)}`}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm font-semibold hover:bg-[#95DA03] transition-colors"
                >
                  <span>Build something similar</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </aside>
          </div>

          {nextItem && nextItem.id !== item.id && (
            <div className="mt-20 pt-10 border-t border-[#D4D6E4] dark:border-[#2F3038] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#4E5066] dark:text-[#ABAAB5]">Next case study</p>
                <p className="mt-1 font-display text-xl font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                  {nextItem.title}
                </p>
              </div>
              <Link
                to={`/portfolio/${nextItem.slug}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#D4D6E4] dark:border-[#2F3038] text-sm font-medium text-[#0E1020] dark:text-[#EDEEF5] hover:border-[#7C5CFF] self-start sm:self-auto whitespace-nowrap"
              >
                <span>View project</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </article>

      <LightboxModal
        items={lightboxItems}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </PageTransition>
  );
}
