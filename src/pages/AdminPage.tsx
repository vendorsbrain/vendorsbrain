import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { collection, doc, getDoc, getDocs, limit, query, serverTimestamp, writeBatch } from 'firebase/firestore';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Database,
  FileText,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  ShieldAlert,
  Wrench,
  X,
} from 'lucide-react';
import { BOOTSTRAP_ADMIN_EMAIL, db, OperationType } from '../firebase';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_SITE_SETTINGS,
  SEED_FAQS,
  SEED_PORTFOLIO,
  SEED_POSTS,
  SEED_SERVICES,
  SEED_TESTIMONIALS,
} from '../data/seedData';
import type {
  BlogPost,
  FaqItem,
  LeadItem,
  PortfolioItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../types';
import { SeoHead } from '../components/SeoHead';
import { BrandLogo } from '../components/BrandLogo';
import { AdminLeadsTab } from '../components/admin/AdminLeadsTab';
import { AdminServicesTab } from '../components/admin/AdminServicesTab';
import { AdminPortfolioTab } from '../components/admin/AdminPortfolioTab';
import { AdminBlogTab } from '../components/admin/AdminBlogTab';
import { AdminFaqsTab, AdminTestimonialsTab } from '../components/admin/AdminSocialProofTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { runFirestoreOp } from '../components/admin/AdminShared';
import { formatFirestoreDate } from '../utils/sanitize';

type TabId = 'dashboard' | 'leads' | 'services' | 'portfolio' | 'blog' | 'testimonials' | 'faqs' | 'settings' | 'setup';

const NAV_ITEMS: Array<{ id: TabId; label: string; Icon: ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'leads', label: 'Leads', Icon: Inbox },
  { id: 'services', label: 'Services', Icon: Wrench },
  { id: 'portfolio', label: 'Portfolio', Icon: Briefcase },
  { id: 'blog', label: 'Blog Posts', Icon: FileText },
  { id: 'testimonials', label: 'Testimonials', Icon: MessageSquareQuote },
  { id: 'faqs', label: 'FAQs', Icon: HelpCircle },
  { id: 'settings', label: 'Site Settings', Icon: Settings },
  { id: 'setup', label: 'Setup Guide', Icon: BookOpen },
];

export default function AdminPage() {
  const { user, authReady, isAdmin, signInWithGoogle, signOutUser, refreshPublicData } = useApp();
  const [tab, setTab] = useState<TabId>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setToast(null);
    }, 4000);
  }, []);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    await runFirestoreOp(OperationType.LIST, 'admin_dashboard', notify, async () => {
      const fetchCol = async <T extends { order?: number; createdAt?: unknown }>(name: string) => {
        const snap = await getDocs(query(collection(db, name), limit(100)));
        return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as unknown as T);
      };
      const [l, s, p, b, t, f, cfgSnap] = await Promise.all([
        fetchCol<LeadItem>('leads'),
        fetchCol<ServiceItem>('services'),
        fetchCol<PortfolioItem>('portfolio'),
        fetchCol<BlogPost>('posts'),
        fetchCol<TestimonialItem>('testimonials'),
        fetchCol<FaqItem>('faqs'),
        getDoc(doc(db, 'site_settings', 'global')),
      ]);

      const toMillis = (v: unknown) =>
        typeof v === 'object' && v !== null && 'toMillis' in v
          ? (v as { toMillis: () => number }).toMillis()
          : 0;

      setLeads(l.sort((a, bItem) => toMillis(bItem.createdAt) - toMillis(a.createdAt)).slice(0, 200));
      setServices(s.sort((a, bItem) => (a.order ?? 999) - (bItem.order ?? 999)));
      setPortfolio(p.sort((a, bItem) => (a.order ?? 999) - (bItem.order ?? 999)));
      setPosts(b.sort((a, bItem) => toMillis(bItem.createdAt) - toMillis(a.createdAt)));
      setTestimonials(t.sort((a, bItem) => (a.order ?? 999) - (bItem.order ?? 999)));
      setFaqs(f.sort((a, bItem) => (a.order ?? 999) - (bItem.order ?? 999)));
      if (cfgSnap.exists()) {
        setSettings({ ...DEFAULT_SITE_SETTINGS, ...(cfgSnap.data() as Partial<SiteSettings>) });
      }
      await refreshPublicData();
    });
    setLoading(false);
  }, [isAdmin, notify, refreshPublicData]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAll();
    }
  }, [authReady, isAdmin, loadAll]);

  const seedSampleContent = async () => {
    if (!isAdmin || seeding) return;
    setSeeding(true);
    await runFirestoreOp(OperationType.WRITE, 'seed_batch', notify, async () => {
      const existingServiceIds = new Set(services.map((s) => s.id));
      const existingPortfolioIds = new Set(portfolio.map((p) => p.id));
      const existingPostIds = new Set(posts.map((p) => p.id));
      const existingTestimonialIds = new Set(testimonials.map((t) => t.id));
      const existingFaqIds = new Set(faqs.map((f) => f.id));

      const batch = writeBatch(db);
      const now = serverTimestamp();
      let added = 0;

      for (const s of SEED_SERVICES) {
        if (existingServiceIds.has(s.id)) continue;
        const { id, ...rest } = s;
        batch.set(doc(db, 'services', id), { ...rest, createdAt: now, updatedAt: now });
        added += 1;
      }
      for (const p of SEED_PORTFOLIO) {
        if (existingPortfolioIds.has(p.id)) continue;
        const { id, ...rest } = p;
        batch.set(doc(db, 'portfolio', id), { ...rest, createdAt: now, updatedAt: now });
        added += 1;
      }
      for (const post of SEED_POSTS) {
        if (existingPostIds.has(post.id)) continue;
        const { id, ...rest } = post;
        batch.set(doc(db, 'posts', id), { ...rest, createdAt: now, updatedAt: now });
        added += 1;
      }
      for (const t of SEED_TESTIMONIALS) {
        if (existingTestimonialIds.has(t.id)) continue;
        const { id, ...rest } = t;
        batch.set(doc(db, 'testimonials', id), { ...rest, createdAt: now, updatedAt: now });
        added += 1;
      }
      for (const f of SEED_FAQS) {
        if (existingFaqIds.has(f.id)) continue;
        const { id, ...rest } = f;
        batch.set(doc(db, 'faqs', id), { ...rest, createdAt: now, updatedAt: now });
        added += 1;
      }

      const cfgSnap = await getDoc(doc(db, 'site_settings', 'global'));
      if (!cfgSnap.exists()) {
        batch.set(doc(db, 'site_settings', 'global'), { ...DEFAULT_SITE_SETTINGS, updatedAt: now });
        added += 1;
      }

      if (added === 0) {
        notify('All default sample records are already present in Firestore.');
        return;
      }

      await batch.commit();
      await loadAll();
      notify(`Seeded ${added} new sample record(s) to Firestore without overwriting existing edits.`);
    });
    setSeeding(false);
  };

  const handleLogin = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in was cancelled or blocked.');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#07080F] text-[#EDEEF5] flex items-center justify-center text-sm">
        Checking authentication...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#07080F] text-[#EDEEF5] flex items-center justify-center p-6">
        <SeoHead title="Admin Sign In | VendorsBrain" description="VendorsBrain CMS admin sign-in." noIndex />
        <div className="max-w-md w-full rounded-2xl border border-[#2F3038] bg-[#0E1020] p-8 space-y-6">
          <div className="space-y-2">
            <BrandLogo />
            <h1 className="font-display text-2xl font-semibold pt-3">Admin Console</h1>
            <p className="text-sm text-[#ABAAB5] leading-relaxed">
              Sign in with your verified Google account to manage leads, services, portfolio, blog posts, testimonials, FAQs, and site settings.
            </p>
          </div>
          {authError && (
            <div className="p-3 rounded-xl border border-[#FF5449]/60 bg-[#FF5449]/10 text-xs text-[#FF5449]">
              {authError}
            </div>
          )}
          <button
            type="button"
            onClick={handleLogin}
            className="w-full py-3.5 px-6 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm font-semibold hover:bg-[#95DA03] transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
          <p className="text-xs text-[#ABAAB5] text-center">
            Authorized owner: <span className="font-mono text-[#EDEEF5]">{BOOTSTRAP_ADMIN_EMAIL}</span>
          </p>
          <div className="pt-4 border-t border-[#2F3038] text-center">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-[#22D3EE] hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to website</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#07080F] text-[#EDEEF5] flex items-center justify-center p-6">
        <SeoHead title="Access Restricted | VendorsBrain" description="Admin access restricted." noIndex />
        <div className="max-w-md w-full rounded-2xl border border-[#2F3038] bg-[#0E1020] p-8 text-center space-y-5">
          <ShieldAlert className="w-10 h-10 text-[#FF5449] mx-auto" />
          <h1 className="font-display text-2xl font-semibold">Access restricted</h1>
          <p className="text-sm text-[#ABAAB5] leading-relaxed">
            You are signed in as <span className="text-[#EDEEF5] font-mono">{user.email}</span>, which is not listed as an administrator. Sign in with an authorized account or add your UID to the <code className="text-[#22D3EE]">admins</code> collection.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button type="button" onClick={() => void signOutUser()} className="px-5 py-2.5 rounded-full bg-[#B6FF3B] text-[#121F00] text-xs font-semibold cursor-pointer">
              Sign out
            </button>
            <Link to="/" className="px-5 py-2.5 rounded-full border border-[#2F3038] text-xs text-[#EDEEF5]">
              Back to site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const newLeadsCount = leads.filter((l) => l.status === 'New').length;
  const contactedCount = leads.filter((l) => l.status === 'Contacted').length;
  const closedCount = leads.filter((l) => l.status === 'Closed').length;
  const activeNav = NAV_ITEMS.find((n) => n.id === tab);

  return (
    <div className="min-h-screen bg-[#07080F] text-[#EDEEF5] flex">
      <SeoHead title="Admin Panel | VendorsBrain" description="VendorsBrain CMS Dashboard." noIndex />

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0E1020] border-r border-[#2F3038] flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-[#2F3038] flex items-center justify-between">
            <Link to="/" aria-label="VendorsBrain website">
              <BrandLogo size="sm" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#ABAAB5] hover:text-[#EDEEF5] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setTab(id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#5B3DF5] text-white'
                      : 'text-[#ABAAB5] hover:text-[#EDEEF5] hover:bg-[#161932]'
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </span>
                  {id === 'leads' && newLeadsCount > 0 && (
                    <span className="font-mono text-xs tabular-nums">{newLeadsCount}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#2F3038] space-y-3">
          <div className="text-xs truncate">
            <p className="font-medium text-[#EDEEF5] truncate">{user.displayName || 'Admin'}</p>
            <p className="text-[#ABAAB5] truncate">{user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="flex-1 text-center py-2 rounded-lg border border-[#2F3038] text-xs text-[#ABAAB5] hover:text-[#EDEEF5]">
              View site
            </Link>
            <button
              type="button"
              onClick={() => void signOutUser()}
              aria-label="Sign out"
              className="px-3 py-2 rounded-lg border border-[#2F3038] text-xs text-[#ABAAB5] hover:text-[#FF5449] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 border-b border-[#2F3038] bg-[#0E1020]/70 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open admin menu"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-11 h-11 rounded-lg border border-[#2F3038] flex items-center justify-center text-[#EDEEF5] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <p className="text-sm text-[#ABAAB5] truncate">
              Admin <span aria-hidden="true">/</span>{' '}
              <span className="font-display font-semibold text-[#EDEEF5]">{activeNav?.label}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={seedSampleContent}
            disabled={seeding}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#2F3038] bg-[#161932] text-xs font-medium text-[#EDEEF5] hover:border-[#22D3EE] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Database className="w-3.5 h-3.5 text-[#22D3EE]" />
            <span>{seeding ? 'Seeding...' : 'Seed sample content'}</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
          {toast && (
            <div
              role="status"
              className={`px-4 py-3 rounded-xl border text-sm ${
                toast.isError
                  ? 'border-[#FF5449]/60 bg-[#FF5449]/10 text-[#FF5449]'
                  : 'border-[#B6FF3B]/50 bg-[#B6FF3B]/10 text-[#B6FF3B]'
              }`}
            >
              {toast.msg}
            </div>
          )}

          {loading && tab === 'dashboard' && leads.length === 0 ? (
            <p className="text-sm text-[#ABAAB5]">Loading workspace data...</p>
          ) : null}

          {tab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total leads', value: leads.length },
                  { label: 'New enquiries', value: newLeadsCount },
                  { label: 'Contacted', value: contactedCount },
                  { label: 'Closed', value: closedCount },
                  { label: 'Services', value: services.length },
                  { label: 'Portfolio items', value: portfolio.length },
                  { label: 'Blog posts', value: posts.length },
                  { label: 'Testimonials & FAQs', value: testimonials.length + faqs.length },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-2xl border border-[#2F3038] bg-[#0E1020] p-5">
                    <p className="text-xs font-mono text-[#ABAAB5]">{kpi.label}</p>
                    <p className="mt-2 font-display text-3xl font-bold text-[#EDEEF5] tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-[#2F3038] bg-[#0E1020] overflow-hidden">
                <div className="px-5 py-4 border-b border-[#2F3038] flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-[#EDEEF5]">Recent leads</h2>
                  <button type="button" onClick={() => setTab('leads')} className="text-xs text-[#22D3EE] hover:underline cursor-pointer">
                    View all
                  </button>
                </div>
                {leads.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#ABAAB5]">
                    No enquiries submitted yet. Test the Contact page form to see leads arrive in real time.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[600px]">
                      <thead className="border-b border-[#2F3038] text-xs font-mono text-[#ABAAB5]">
                        <tr>
                          <th className="py-3 px-4">Name</th>
                          <th className="py-3 px-4">Service</th>
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2F3038]/70">
                        {leads.slice(0, 5).map((l) => (
                          <tr key={l.id}>
                            <td className="py-3 px-4">
                              <p className="font-medium text-[#EDEEF5]">{l.name}</p>
                              <p className="text-xs text-[#ABAAB5]">{l.email}</p>
                            </td>
                            <td className="py-3 px-4 text-xs text-[#ABAAB5]">{l.service}</td>
                            <td className="py-3 px-4 text-xs text-[#ABAAB5] tabular-nums">{formatFirestoreDate(l.createdAt)}</td>
                            <td className="py-3 px-4 text-xs font-mono text-[#B6FF3B]">{l.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'leads' && <AdminLeadsTab leads={leads} onReload={loadAll} onNotify={notify} />}
          {tab === 'services' && <AdminServicesTab items={services} onReload={loadAll} onNotify={notify} />}
          {tab === 'portfolio' && <AdminPortfolioTab items={portfolio} onReload={loadAll} onNotify={notify} />}
          {tab === 'blog' && <AdminBlogTab items={posts} onReload={loadAll} onNotify={notify} />}
          {tab === 'testimonials' && <AdminTestimonialsTab items={testimonials} onReload={loadAll} onNotify={notify} />}
          {tab === 'faqs' && <AdminFaqsTab items={faqs} onReload={loadAll} onNotify={notify} />}
          {tab === 'settings' && <AdminSettingsTab settings={settings} onReload={loadAll} onNotify={notify} />}
          {tab === 'setup' && (
            <div className="rounded-2xl border border-[#2F3038] bg-[#0E1020] p-6 sm:p-8 space-y-6 text-sm text-[#ABAAB5] leading-relaxed">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#EDEEF5]">Zapier Webhook &amp; Environment Setup</h2>
                <p className="mt-2">
                  Configure these environment variables in your deployment Secrets panel (see <code className="text-[#22D3EE]">.env.example</code> and <code className="text-[#22D3EE]">SETUP.md</code> for full walkthroughs).
                </p>
              </div>
              <div className="space-y-2 font-mono text-xs bg-[#07080F] border border-[#2F3038] rounded-xl p-4 text-[#EDEEF5] overflow-x-auto">
                <p>ZAPIER_WEBHOOK_URL=&quot;https://hooks.zapier.com/hooks/catch/...&quot;</p>
                <p>VITE_WHATSAPP_NUMBER=&quot;918426975309&quot;</p>
                <p>VITE_GA_MEASUREMENT_ID=&quot;G-XXXXXXXXXX&quot;</p>
                <p>VITE_GSC_VERIFICATION=&quot;your-verification-token&quot;</p>
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#EDEEF5] mb-2">Zapier Catch Hook Payload</h3>
                <pre className="font-mono text-xs bg-[#07080F] border border-[#2F3038] rounded-xl p-4 text-[#EDEEF5] overflow-x-auto">{JSON.stringify({
                  event: 'vendorsbrain.lead.created',
                  leadId: 'firestore_doc_id',
                  name: 'Alex Morgan',
                  email: 'alex@enterprise.com',
                  phone: '+1 555 234 8910',
                  company: 'Kestrel Logistics',
                  service: 'AI Automation',
                  budget: '$15k – $50k',
                  preferredSlot: 'Tue · 10:00 AM EST',
                  message: 'Project details...',
                  status: 'New',
                }, null, 2)}</pre>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
