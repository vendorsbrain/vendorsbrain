import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/PageTransition';
import { SmartImage } from '../components/SmartImage';

export default function BlogPage() {
  const { posts, settings } = useApp();
  const [category, setCategory] = useState('All');
  const [queryText, setQueryText] = useState('');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(posts.map((p) => p.category)))],
    [posts],
  );

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return posts.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [posts, category, queryText]);

  return (
    <PageTransition>
      <SeoHead
        title={`Blog & Engineering Insights | ${settings.brandName}`}
        description="Practical guides on production RAG chatbots, AI workflow automation, Zapier integrations, technical SEO, and measurable growth."
      />

      <section className="pt-16 pb-12 border-b border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">Blog</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#0E1020] dark:text-[#EDEEF5] max-w-3xl">
            Playbooks from shipping AI and growth systems.
          </h1>

          <div className="mt-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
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

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#4E5066] dark:text-[#ABAAB5] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search blog articles"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#EEF0F8] dark:bg-[#0E1020] border border-[#D4D6E4] dark:border-[#2F3038] text-sm text-[#0E1020] dark:text-[#EDEEF5] placeholder-[#4E5066] dark:placeholder-[#ABAAB5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5CFF]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] p-12 text-center">
              <p className="font-display text-lg font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                No articles matched your search
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((post, idx) => (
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
                      accent={idx % 3 === 1 ? 'cyan' : idx % 3 === 2 ? 'lime' : 'violet'}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#4E5066] dark:text-[#ABAAB5]">
                        {post.category} · {post.publishedDate || 'Recent'} · {post.readTime}
                      </p>
                      <h2 className="mt-2.5 font-display text-xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] group-hover:text-[#5B3DF5] dark:group-hover:text-[#B6FF3B] transition-colors">
                        {post.title}
                      </h2>
                      <p className="mt-2.5 text-sm text-[#4E5066] dark:text-[#ABAAB5] line-clamp-3 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-[#D4D6E4]/70 dark:border-[#2F3038]/70 flex items-center justify-between text-xs">
                      <span className="text-[#4E5066] dark:text-[#ABAAB5]">{post.authorName}</span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#0E1020] dark:text-[#EDEEF5]">
                        <span>Read</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
