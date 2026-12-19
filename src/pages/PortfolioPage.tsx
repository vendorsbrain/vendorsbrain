import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Maximize2, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/PageTransition';
import { SmartImage } from '../components/SmartImage';
import { LightboxModal, type LightboxEntry } from '../components/LightboxModal';

type MediaFilter = 'all' | 'image' | 'video';

export default function PortfolioPage() {
  const { portfolio, settings } = useApp();
  const [category, setCategory] = useState<string>('All');
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(portfolio.map((p) => p.category)));
    return ['All', ...unique];
  }, [portfolio]);

  const filtered = useMemo(
    () =>
      portfolio.filter((item) => {
        if (category !== 'All' && item.category !== category) return false;
        if (mediaFilter !== 'all' && item.mediaType !== mediaFilter) return false;
        return true;
      }),
    [portfolio, category, mediaFilter],
  );

  const lightboxEntries: LightboxEntry[] = useMemo(
    () =>
      filtered.map((item) => ({
        title: item.title,
        subtitle: `${item.client} · ${item.category} · ${item.primaryMetric}`,
        mediaType: item.mediaType,
        imageUrl: item.coverImage,
        videoUrl: item.videoUrl,
        duration: item.videoDuration,
      })),
    [filtered],
  );

  return (
    <PageTransition>
      <SeoHead
        title={`Portfolio & Case Studies | ${settings.brandName}`}
        description="Explore verified AI automation, LLM chatbot, web application, digital marketing, and SEO case studies plus video walkthroughs."
      />

      <section className="pt-16 pb-12 border-b border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">Portfolio</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#0E1020] dark:text-[#EDEEF5] max-w-3xl">
            Production systems and quantified outcomes.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#4E5066] dark:text-[#ABAAB5] max-w-2xl">
            Filter case studies by discipline or switch to the video gallery for architectural walkthroughs. Click any media frame to inspect it in the lightbox.
          </p>

          <div className="mt-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[44px] md:min-h-0 px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    category === cat
                      ? 'bg-[#5B3DF5] text-white'
                      : 'bg-[#EEF0F8] dark:bg-[#0E1020] border border-[#D4D6E4] dark:border-[#2F3038] text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF0F8] dark:bg-[#0E1020] border border-[#D4D6E4] dark:border-[#2F3038] self-start">
              {[
                { id: 'all' as const, label: 'All media' },
                { id: 'image' as const, label: 'Case studies' },
                { id: 'video' as const, label: 'Video gallery' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMediaFilter(tab.id)}
                  className={`min-h-[44px] md:min-h-0 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    mediaFilter === tab.id
                      ? 'bg-[#FFFFFF] dark:bg-[#161932] text-[#0E1020] dark:text-[#EDEEF5] shadow-sm'
                      : 'text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] p-12 text-center">
              <p className="font-display text-lg font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                No projects match those filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setMediaFilter('all');
                }}
                className="mt-4 px-5 py-2 rounded-full border border-[#D4D6E4] dark:border-[#2F3038] text-xs font-medium text-[#0E1020] dark:text-[#EDEEF5] cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((item, idx) => (
                <article
                  key={item.id}
                  className="group rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] overflow-hidden flex flex-col hover:border-[#7C5CFF] dark:hover:border-[#22D3EE]/70 transition-colors"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#0A0C18]">
                    <SmartImage
                      src={item.coverImage}
                      alt={item.title}
                      fallbackTitle={item.client}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={
                        item.mediaType === 'video'
                          ? `Play video showcase: ${item.title}`
                          : `Open image preview: ${item.title}`
                      }
                      className="absolute inset-0 flex items-center justify-center bg-[#07080F]/0 group-hover:bg-[#07080F]/45 transition-colors cursor-pointer"
                    >
                      {item.mediaType === 'video' ? (
                        <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#B6FF3B] text-[#121F00] shadow-xl group-hover:scale-105 transition-transform">
                          <Play className="w-6 h-6 ml-0.5 fill-current" />
                        </span>
                      ) : (
                        <span className="opacity-0 group-hover:opacity-100 inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#0E1020]/90 border border-[#2F3038] text-[#EDEEF5] transition-opacity">
                          <Maximize2 className="w-4 h-4" />
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div>
                      <p className="text-xs font-mono text-[#4E5066] dark:text-[#ABAAB5]">
                        {item.client} · {item.category}
                        {item.mediaType === 'video' && item.videoDuration ? ` · ${item.videoDuration}` : ''}
                      </p>
                      <h2 className="mt-2.5 font-display text-lg font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                        <Link
                          to={`/portfolio/${item.slug}`}
                          className="hover:text-[#5B3DF5] dark:hover:text-[#B6FF3B] transition-colors"
                        >
                          {item.title}
                        </Link>
                      </h2>
                      <p className="mt-2 text-sm text-[#4E5066] dark:text-[#ABAAB5] line-clamp-2 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70 flex items-center justify-between gap-3">
                      <span className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] tabular-nums">
                        {item.primaryMetric}
                      </span>
                      <Link
                        to={`/portfolio/${item.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#0E1020] dark:text-[#EDEEF5] hover:text-[#5B3DF5] dark:hover:text-[#B6FF3B] whitespace-nowrap shrink-0"
                      >
                        <span>Read study</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <LightboxModal
        items={lightboxEntries}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </PageTransition>
  );
}
