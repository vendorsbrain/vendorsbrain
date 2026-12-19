import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { ArrowLeft, Check, Link2, Linkedin, Twitter } from 'lucide-react';
import { db } from '../firebase';
import { useApp } from '../context/AppContext';
import type { BlogPost } from '../types';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/PageTransition';
import { SmartImage } from '../components/SmartImage';
import { sanitizeRichHtml } from '../utils/sanitize';

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { posts, settings, publicLoading } = useApp();
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [remotePost, setRemotePost] = useState<BlogPost | null>(null);
  const [fetching, setFetching] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const localPost = posts.find((p) => p.slug === slug);
  const post = localPost || (remotePost?.slug === slug ? remotePost : undefined);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (localPost || !slug) {
      setFetching(false);
      return;
    }
    let active = true;
    setFetching(true);
    (async () => {
      try {
        const q = query(collection(db, 'posts'), where('published', '==', true), limit(50));
        const snap = await getDocs(q);
        const match = snap.docs.find((d) => d.data().slug === slug);
        if (active) {
          setRemotePost(match ? { id: match.id, ...(match.data() as Omit<BlogPost, 'id'>) } : null);
        }
      } catch {
        if (active) setRemotePost(null);
      } finally {
        if (active) setFetching(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug, localPost]);

  const safeHtml = useMemo(() => (post ? sanitizeRichHtml(post.content) : ''), [post]);

  if (!post && (publicLoading || fetching)) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-28 text-center text-sm text-[#4E5066] dark:text-[#ABAAB5]">
        Loading article...
      </div>
    );
  }

  if (!post) {
    return (
      <PageTransition>
        <div className="max-w-3xl mx-auto px-6 py-28 text-center">
          <h1 className="font-display text-3xl font-bold text-[#0E1020] dark:text-[#EDEEF5]">
            Article not found
          </h1>
          <Link
            to="/blog"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to blog</span>
          </Link>
        </div>
      </PageTransition>
    );
  }

  const shareUrl = `${window.location.origin}/blog/${post.slug}`;
  const shareText = encodeURIComponent(post.title);
  const encodedUrl = encodeURIComponent(shareUrl);

  const scheduleResetCopy = () => {
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 2400);
  };

  const copyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setCopyState('copied');
        scheduleResetCopy();
        return;
      }
    } catch {
      // fall through to textarea copy for restricted iframe contexts
    }
    try {
      const el = document.createElement('textarea');
      el.value = shareUrl;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(el);
      setCopyState(ok ? 'copied' : 'failed');
    } catch {
      setCopyState('failed');
    }
    scheduleResetCopy();
  };

  const related = posts.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <PageTransition>
      <SeoHead
        title={post.seoTitle || `${post.title} | ${settings.brandName}`}
        description={post.seoDescription || post.excerpt}
        type="article"
        image={post.coverImage}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.excerpt,
          author: { '@type': 'Person', name: post.authorName },
          publisher: { '@type': 'Organization', name: settings.brandName },
          datePublished: post.publishedDate,
        }}
      />

      <article className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5] mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All articles</span>
          </Link>

          <p className="text-xs font-mono text-[#5B3DF5] dark:text-[#22D3EE]">
            {post.category} · {post.publishedDate || 'Recent'} · {post.readTime}
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
            {post.title}
          </h1>
          <p className="mt-5 text-lg text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
            {post.excerpt}
          </p>

          <div className="mt-8 pb-6 border-b border-[#D4D6E4] dark:border-[#2F3038] flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-display text-sm font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                {post.authorName}
              </p>
              {post.authorRole && (
                <p className="text-xs text-[#4E5066] dark:text-[#ABAAB5]">{post.authorRole}</p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on LinkedIn"
                className="inline-flex items-center justify-center w-11 h-11 md:w-9 md:h-9 rounded-lg border border-[#D4D6E4] dark:border-[#2F3038] text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#22D3EE]"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on X"
                className="inline-flex items-center justify-center w-11 h-11 md:w-9 md:h-9 rounded-lg border border-[#D4D6E4] dark:border-[#2F3038] text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#22D3EE]"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={copyLink}
                aria-live="polite"
                className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 px-3 py-2 rounded-lg border border-[#D4D6E4] dark:border-[#2F3038] text-xs font-medium text-[#0E1020] dark:text-[#EDEEF5] hover:border-[#7C5CFF] cursor-pointer whitespace-nowrap"
              >
                {copyState === 'copied' ? (
                  <Check className="w-3.5 h-3.5 text-[#365700] dark:text-[#B6FF3B]" />
                ) : (
                  <Link2 className="w-3.5 h-3.5" />
                )}
                <span>
                  {copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Copy blocked' : 'Copy link'}
                </span>
              </button>
            </div>
          </div>

          {post.coverImage && (
            <div className="mt-8 rounded-2xl overflow-hidden border border-[#D4D6E4] dark:border-[#2F3038] aspect-[16/10] bg-[#0A0C18]">
              <SmartImage
                src={post.coverImage}
                alt={post.title}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Sanitized via DOMPurify strict tag/attribute allowlist */}
          <div
            className="prose-vb mt-10 text-base text-[#0E1020]/90 dark:text-[#EDEEF5]/90"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />

          {related.length > 0 && (
            <section className="mt-20 pt-10 border-t border-[#D4D6E4] dark:border-[#2F3038]">
              <h2 className="font-display text-xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-6">
                More from VendorsBrain
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    to={`/blog/${r.slug}`}
                    className="rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] p-6 hover:border-[#7C5CFF] transition-colors"
                  >
                    <p className="text-xs text-[#4E5066] dark:text-[#ABAAB5]">
                      {r.category} · {r.readTime}
                    </p>
                    <h3 className="mt-2 font-display text-base font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                      {r.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </PageTransition>
  );
}
