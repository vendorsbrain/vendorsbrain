import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { auth, checkIsAdmin, db, googleProvider } from '../firebase';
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
  PortfolioItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../types';

export type ThemeMode = 'dark' | 'light';

interface AppContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  posts: BlogPost[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  settings: SiteSettings;
  dataSource: 'seed' | 'firestore';
  publicLoading: boolean;
  refreshPublicData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem('vb-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [services, setServices] = useState<ServiceItem[]>(SEED_SERVICES);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(SEED_PORTFOLIO);
  const [posts, setPosts] = useState<BlogPost[]>(SEED_POSTS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(SEED_TESTIMONIALS);
  const [faqs, setFaqs] = useState<FaqItem[]>(SEED_FAQS);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [dataSource, setDataSource] = useState<'seed' | 'firestore'>('seed');
  const [publicLoading, setPublicLoading] = useState(true);
  const authRunIdRef = useRef(0);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('vb-theme', theme);
    } catch {
      // ignore storage errors
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#07080F' : '#F7F8FC');
    }
  }, [theme]);

  const setTheme = useCallback((mode: ThemeMode) => setThemeState(mode), []);
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    let mounted = true;
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      const runId = ++authRunIdRef.current;
      if (!mounted) return;
      setUser(nextUser);
      if (nextUser) {
        const adminStatus = await checkIsAdmin(nextUser);
        if (!mounted || runId !== authRunIdRef.current) return;
        setIsAdmin(adminStatus);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => {
      mounted = false;
      authRunIdRef.current += 1;
      unsub();
    };
  }, []);

  const refreshPublicData = useCallback(async () => {
    setPublicLoading(true);
    try {
      const safeFetchList = async <T extends object>(
        colName: string,
      ): Promise<{ ok: boolean; items: T[] }> => {
        try {
          const q = query(collection(db, colName), where('published', '==', true), limit(50));
          const snap = await getDocs(q);
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as unknown as T)
            .sort((a, b) => {
              const ao = (a as { order?: number }).order ?? 999;
              const bo = (b as { order?: number }).order ?? 999;
              return ao - bo;
            });
          return { ok: true, items };
        } catch {
          return { ok: false, items: [] };
        }
      };

      const [liveServices, livePortfolio, livePosts, liveTestimonials, liveFaqs, liveSettings] =
        await Promise.all([
          safeFetchList<ServiceItem>('services'),
          safeFetchList<PortfolioItem>('portfolio'),
          safeFetchList<BlogPost>('posts'),
          safeFetchList<TestimonialItem>('testimonials'),
          safeFetchList<FaqItem>('faqs'),
          (async () => {
            try {
              const snap = await getDoc(doc(db, 'site_settings', 'global'));
              if (snap.exists()) {
                return { ...DEFAULT_SITE_SETTINGS, ...(snap.data() as Partial<SiteSettings>) };
              }
            } catch {
              // fallback to defaults
            }
            return null;
          })(),
        ]);

      const anyLiveItems = [liveServices, livePortfolio, livePosts, liveTestimonials, liveFaqs].some(
        (r) => r.ok && r.items.length > 0,
      );
      // Once site_settings/global exists, respect intentionally empty collections instead of resurrecting seed rows.
      const isSettingsManaged = Boolean(liveSettings);

      if (liveServices.ok && (liveServices.items.length > 0 || isSettingsManaged)) {
        setServices(liveServices.items);
      }
      if (livePortfolio.ok && (livePortfolio.items.length > 0 || isSettingsManaged)) {
        setPortfolio(livePortfolio.items);
      }
      if (livePosts.ok && (livePosts.items.length > 0 || isSettingsManaged)) {
        setPosts(livePosts.items);
      }
      if (liveTestimonials.ok && (liveTestimonials.items.length > 0 || isSettingsManaged)) {
        setTestimonials(liveTestimonials.items);
      }
      if (liveFaqs.ok && (liveFaqs.items.length > 0 || isSettingsManaged)) {
        setFaqs(liveFaqs.items);
      }
      if (liveSettings) setSettings(liveSettings);
      if (isSettingsManaged || anyLiveItems) setDataSource('firestore');
    } finally {
      setPublicLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const runId = ++authRunIdRef.current;
    const adminStatus = await checkIsAdmin(result.user);
    if (runId === authRunIdRef.current) {
      setIsAdmin(adminStatus);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    authRunIdRef.current += 1;
    await signOut(auth);
    setIsAdmin(false);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      user,
      authReady,
      isAdmin,
      signInWithGoogle,
      signOutUser,
      services,
      portfolio,
      posts,
      testimonials,
      faqs,
      settings,
      dataSource,
      publicLoading,
      refreshPublicData,
    }),
    [
      theme,
      setTheme,
      toggleTheme,
      user,
      authReady,
      isAdmin,
      signInWithGoogle,
      signOutUser,
      services,
      portfolio,
      posts,
      testimonials,
      faqs,
      settings,
      dataSource,
      publicLoading,
      refreshPublicData,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
