import { useState } from 'react';
import { ArrowUpRight, Instagram, Linkedin } from 'lucide-react';
import { SOCIAL_FEED_POSTS } from '../data/seedData';
import { useApp } from '../context/AppContext';
import { SmartImage } from './SmartImage';
import { isExternalHttpUrl, safeHref } from '../utils/sanitize';

type PlatformFilter = 'All' | 'LinkedIn' | 'Instagram';

export function SocialFeedSection() {
  const { settings } = useApp();
  const [filter, setFilter] = useState<PlatformFilter>('All');

  const visible =
    filter === 'All'
      ? SOCIAL_FEED_POSTS
      : SOCIAL_FEED_POSTS.filter((p) => p.platform === filter);

  const getUrl = (key: 'linkedin' | 'instagram') => {
    const candidate = settings.socialLinks?.[key];
    return isExternalHttpUrl(candidate) ? safeHref(candidate) : `https://${key}.com`;
  };

  return (
    <section className="py-24 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">
              From our social channels
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
              Behind the builds on LinkedIn and Instagram.
            </h2>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EEF0F8] dark:bg-[#0E1020] border border-[#D4D6E4] dark:border-[#2F3038] self-start">
            {(['All', 'LinkedIn', 'Instagram'] as PlatformFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`min-h-[44px] md:min-h-0 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  filter === tab
                    ? 'bg-[#FFFFFF] dark:bg-[#161932] text-[#0E1020] dark:text-[#EDEEF5] shadow-sm'
                    : 'text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visible.map((post) => {
            const Icon = post.platform === 'LinkedIn' ? Linkedin : Instagram;
            return (
              <a
                key={post.id}
                href={getUrl(post.urlKey)}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] overflow-hidden flex flex-col hover:border-[#7C5CFF] dark:hover:border-[#22D3EE]/70 transition-colors"
              >
                <div className="px-4 py-3 flex items-center justify-between text-xs text-[#4E5066] dark:text-[#ABAAB5]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#0E1020] dark:text-[#EDEEF5]">
                    <Icon className="w-3.5 h-3.5 text-[#5B3DF5] dark:text-[#22D3EE]" aria-hidden="true" />
                    {post.handle}
                  </span>
                  <span>{post.date}</span>
                </div>
                <div className="aspect-[4/3] overflow-hidden bg-[#0A0C18]">
                  <SmartImage
                    src={post.image}
                    alt={`${post.platform} post by VendorsBrain`}
                    accent={post.accent}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <p className="text-xs leading-relaxed text-[#4E5066] dark:text-[#ABAAB5] line-clamp-3">
                    {post.caption}
                  </p>
                  <div className="flex items-center justify-between text-xs text-[#4E5066] dark:text-[#ABAAB5] tabular-nums pt-2 border-t border-[#D4D6E4]/60 dark:border-[#2F3038]/60">
                    <span>{post.likes} likes · {post.comments} replies</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#5B3DF5] dark:text-[#B6FF3B]" aria-hidden="true" />
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
