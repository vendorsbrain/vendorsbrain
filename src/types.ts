export type ServiceCategory = 'AI & Automation' | 'Engineering' | 'Growth & Marketing';

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  tagline?: string;
  shortDescription: string;
  fullDescription: string;
  category: ServiceCategory;
  icon?: string;
  deliverables: string[];
  techStack: string[];
  outcomes?: string[];
  timeline?: string;
  startingPrice?: string;
  order: number;
  featured: boolean;
  published: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type PortfolioCategory =
  | 'AI Automation'
  | 'LLM Chatbots'
  | 'API Integration'
  | 'Web & App'
  | 'Digital Marketing'
  | 'SEO';

export interface CaseStudyMetric {
  value: string;
  label: string;
}

export interface PortfolioItem {
  id: string;
  slug: string;
  title: string;
  client: string;
  industry?: string;
  category: PortfolioCategory;
  mediaType: 'image' | 'video';
  coverImage: string;
  videoUrl?: string;
  videoDuration?: string;
  summary: string;
  challenge?: string;
  solution?: string;
  outcome?: string;
  timeline?: string;
  primaryMetric: string;
  metrics?: CaseStudyMetric[];
  gallery?: string[];
  tags?: string[];
  featured: boolean;
  published: boolean;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage?: string;
  authorName: string;
  authorRole?: string;
  readTime: string;
  publishedDate?: string;
  seoTitle?: string;
  seoDescription?: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  author: string;
  role: string;
  company: string;
  quote: string;
  outcomeMetric?: string;
  order: number;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type LeadStatus = 'New' | 'Contacted' | 'Closed';

export interface LeadItem {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service: string;
  budget?: string;
  message: string;
  preferredSlot?: string;
  status: LeadStatus;
  webhookForwarded?: boolean;
  sourcePage?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HeroStat {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
}

export interface SocialLinks {
  linkedin?: string;
  instagram?: string;
  twitter?: string;
  github?: string;
  youtube?: string;
}

export interface SiteSettings {
  brandName: string;
  logoUrl?: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaLabel?: string;
  heroStats?: HeroStat[];
  trustedBy?: string[];
  aboutHeadline?: string;
  aboutStory?: string;
  finalCtaHeadline?: string;
  finalCtaSubheadline?: string;
  contactEmail: string;
  contactPhone?: string;
  whatsappNumber: string;
  whatsappPrefill?: string;
  address?: string;
  footerTagline?: string;
  socialLinks?: SocialLinks;
  seoTitle: string;
  seoDescription: string;
  ogImage?: string;
  updatedAt?: unknown;
}

export interface SocialFeedPost {
  id: string;
  platform: 'LinkedIn' | 'Instagram';
  handle: string;
  date: string;
  caption: string;
  image?: string;
  accent?: 'violet' | 'cyan' | 'lime';
  likes: number;
  comments: number;
  urlKey: 'linkedin' | 'instagram';
}
