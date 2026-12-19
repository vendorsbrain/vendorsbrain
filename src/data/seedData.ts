import type {
  BlogPost,
  FaqItem,
  PortfolioItem,
  ServiceItem,
  SiteSettings,
  SocialFeedPost,
  TestimonialItem,
} from '../types';

export const GENERATED_ASSETS = {
  logistics: '/src/assets/images/case_study_logistics_1797584358070.jpg',
  fintech: '/src/assets/images/case_study_fintech_1797584359040.jpg',
  ecommerce: '/src/assets/images/case_study_ecommerce_1797584359781.jpg',
  studio: '/src/assets/images/about_agency_studio_1797584360965.jpg',
  blogLlm: '/src/assets/images/blog_llm_architecture_1797584360583.jpg',
  blogGrowth: '/src/assets/images/blog_growth_engine_1797584360931.jpg',
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'VendorsBrain',
  logoUrl: '',
  heroHeadline: 'Your business, with a brain.',
  heroSubheadline:
    'We engineer production AI automation, LLM chatbots, custom APIs, web platforms, and performance growth systems that cut manual overhead and compound revenue.',
  heroCtaLabel: 'Book a Free Consultation',
  heroStats: [
    { value: 42, suffix: '+', label: 'AI systems deployed' },
    { value: 3.4, decimals: 1, suffix: 'M', label: 'Automated runs / month' },
    { value: 68, suffix: '%', label: 'Avg. manual effort reduced' },
    { value: 24, suffix: 'h', label: 'Lead response SLA' },
  ],
  trustedBy: [
    'Kestrel Logistics',
    'Meridian Pay',
    'Veloce Retail',
    'Northstar Health',
    'Halcyon Manufacturing',
    'Cinder Energy',
  ],
  aboutHeadline: 'Applied AI engineering paired with measurable commercial growth.',
  aboutStory:
    'VendorsBrain was founded to bridge the gap between flashy AI prototypes and reliable, revenue-generating software. Our senior engineers, automation architects, product designers, and performance marketers work as one integrated squad—shipping systems that plug cleanly into your CRM, ERP, storefront, and support stack with full observability from day one.',
  finalCtaHeadline: 'Ready to give your operations an intelligent edge?',
  finalCtaSubheadline:
    'Schedule a 20-minute architecture and growth call. You leave with a concrete workflow map, timeline, and budget range.',
  contactEmail: 'vendorsbrain@gmail.com',
  contactPhone: '+91 8426975309',
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) || '918426975309',
  whatsappPrefill: 'Hi VendorsBrain! I would like to discuss an AI or digital growth project.',
  address: '',
  footerTagline: 'AI solutions & digital agency building intelligent software and measurable growth engines.',
  socialLinks: {
    linkedin: 'https://www.linkedin.com/company/vendorsbrain',
    instagram: 'https://www.instagram.com/vendorsbrain',
    twitter: 'https://x.com/vendorsbrain',
    github: 'https://github.com/vendorsbrain',
    youtube: 'https://www.youtube.com/@vendorsbrain',
  },
  seoTitle: 'VendorsBrain — AI Solutions & Digital Agency',
  seoDescription:
    'Your business, with a brain. VendorsBrain builds AI automation, LLM chatbots, API integrations, custom web apps, digital marketing, and SEO systems.',
  ogImage: GENERATED_ASSETS.logistics,
};

export const SEED_SERVICES: ServiceItem[] = [
  {
    id: 'ai-automation',
    slug: 'ai-automation',
    title: 'AI Automation',
    tagline: 'Replace repetitive back-office bottlenecks with auditable autonomous workflows.',
    shortDescription:
      'End-to-end agent pipelines for document extraction, lead routing, dispatch scheduling, and internal approvals.',
    fullDescription:
      'Most teams lose 25–40% of weekly capacity copying data between spreadsheets, inboxes, ERPs, and CRMs. VendorsBrain designs deterministic-plus-AI automation pipelines that classify incoming documents, validate fields against business rules, trigger downstream actions, and route low-confidence edge cases to humans for one-click review.\n\nEvery workflow ships with structured retries, audit logs, cost monitoring, and role-based access controls so your operations team stays in full command.',
    category: 'AI & Automation',
    icon: 'Workflow',
    deliverables: [
      'Workflow audit & ROI prioritization matrix',
      'Multi-step AI orchestration (Zapier, Make, n8n, or custom TypeScript/Python)',
      'Document OCR, invoice parsing & structured validation',
      'Human-in-the-loop approval queues & Slack/email alerts',
      'Error handling, dead-letter retries & runbooks',
      'Team onboarding and handover documentation',
    ],
    techStack: ['OpenAI / Gemini', 'n8n', 'Zapier', 'Make', 'Python', 'TypeScript', 'Cloud Functions', 'PostgreSQL'],
    outcomes: [
      '60–75% reduction in manual triage hours within 90 days',
      'Sub-minute SLA on inbound lead & ticket routing',
      'Zero dropped handoffs across CRM and billing systems',
    ],
    timeline: '3–6 weeks',
    startingPrice: 'From $6,500',
    order: 1,
    featured: true,
    published: true,
    seoTitle: 'AI Automation Services | VendorsBrain',
    seoDescription: 'Automate document processing, lead routing, and cross-system operations with auditable AI workflows.',
  },
  {
    id: 'llm-chatbot-integration',
    slug: 'llm-chatbot-integration',
    title: 'LLM Chatbot Integration',
    tagline: 'Grounded conversational agents that resolve support and qualify buyers around the clock.',
    shortDescription:
      'Retrieval-augmented assistants trained on your docs, catalog, and policies—deployed on web, WhatsApp, and Slack.',
    fullDescription:
      'Generic chat widgets frustrate customers with canned answers. We build citation-backed LLM assistants powered by your live knowledge base, order databases, and scheduling tools. Each assistant answers strictly from verified sources, captures structured qualification data directly into your CRM, and executes seamless warm handoffs to live agents when needed.\n\nWe run automated evaluation suites before launch to guard against hallucinations, prompt injection, and off-brand tone.',
    category: 'AI & Automation',
    icon: 'MessageSquareCode',
    deliverables: [
      'Knowledge base ingestion & vector indexing pipeline',
      'Custom-branded web widget, WhatsApp & Slack connectors',
      'Tool calling for booking, order lookups & CRM capture',
      'Guardrails, citation enforcement & fallback escalation',
      'Evaluation benchmark suite (50+ real edge-case prompts)',
      'Conversation analytics dashboard & continuous tuning',
    ],
    techStack: ['Gemini API', 'RAG Pipelines', 'Pinecone / pgvector', 'WhatsApp Business API', 'React', 'Node.js'],
    outcomes: [
      '64% of tier-1 customer questions resolved without agent intervention',
      '2.3x faster inbound lead qualification outside business hours',
      'Verified source citations on every policy answer',
    ],
    timeline: '2–5 weeks',
    startingPrice: 'From $5,000',
    order: 2,
    featured: true,
    published: true,
    seoTitle: 'LLM Chatbot Integration | VendorsBrain',
    seoDescription: 'Deploy grounded, citation-backed AI chatbots on web, WhatsApp, and Slack connected to your live CRM and catalog.',
  },
  {
    id: 'api-integration',
    slug: 'api-integration',
    title: 'API Integration',
    tagline: 'Unify disconnected SaaS tools, legacy ERPs, and partner feeds into one reliable layer.',
    shortDescription:
      'Resilient REST, GraphQL, and webhook middleware connecting Shopify, HubSpot, Salesforce, Stripe, and custom databases.',
    fullDescription:
      'Growth stalls when sales, finance, and fulfillment operate on mismatched copies of reality. Our backend engineers build idempotent, schema-validated integration layers that synchronize customers, inventory, invoices, and telemetry in near real time.\n\nWe handle rate limits, pagination, OAuth token rotation, HMAC webhook verification, and clean staging environments so upgrades never break production.',
    category: 'Engineering',
    icon: 'Cable',
    deliverables: [
      'System architecture & data-contract mapping',
      'REST / GraphQL connectors & webhook listeners',
      'Idempotency keys, retry queues & signature verification',
      'Real-time bi-directional sync or scheduled batch pipelines',
      'Automated integration test suite & OpenAPI docs',
      'Alerting for schema drift and upstream outages',
    ],
    techStack: ['TypeScript', 'Node.js', 'REST / GraphQL', 'Webhooks', 'Stripe', 'HubSpot', 'Salesforce', 'Shopify'],
    outcomes: [
      '99.95% sync reliability across billing and inventory feeds',
      'Eliminated duplicate customer records across 5+ tools',
      'Single canonical event stream for executive reporting',
    ],
    timeline: '2–6 weeks',
    startingPrice: 'From $4,800',
    order: 3,
    featured: true,
    published: true,
    seoTitle: 'API & Workflow Integration | VendorsBrain',
    seoDescription: 'Connect CRMs, ERPs, payment gateways, and custom software with resilient, secure API integration engineering.',
  },
  {
    id: 'web-app-development',
    slug: 'web-app-development',
    title: 'Web & App Development',
    tagline: 'Fast, accessible digital products engineered for conversion and long-term scale.',
    shortDescription:
      'Custom React, TypeScript, Next.js, and Firebase/cloud web platforms, client portals, SaaS apps, and mobile-first experiences.',
    fullDescription:
      'From high-converting marketing flagship sites to multi-role internal portals and SaaS products, we design and ship clean, maintainable codebases. Every project begins with interactive wireframes and a cohesive design system, followed by iterative weekly builds you can click through in real time.\n\nPerformance, accessibility (WCAG AA), SEO structure, and automated security rules are built into every sprint—not bolted on after launch.',
    category: 'Engineering',
    icon: 'Layers',
    deliverables: [
      'UX architecture, wireframes & component design system',
      'Responsive frontend (React, TypeScript, Tailwind CSS)',
      'Cloud backend, auth & database schema (Firebase / Postgres)',
      'CMS & admin dashboards for non-technical teams',
      'Core Web Vitals optimization & accessibility QA',
      'CI/CD deployment & 30-day post-launch warranty',
    ],
    techStack: ['React', 'TypeScript', 'Tailwind CSS', 'Next.js', 'Firebase', 'Node.js', 'Framer Motion', 'PostgreSQL'],
    outcomes: [
      '95+ Lighthouse performance and accessibility scores',
      '41% lift in demo conversion after flagship redesigns',
      'Self-serve CMS eliminating engineering bottlenecks',
    ],
    timeline: '4–10 weeks',
    startingPrice: 'From $9,500',
    order: 4,
    featured: true,
    published: true,
    seoTitle: 'Custom Web & App Development | VendorsBrain',
    seoDescription: 'Bespoke React, TypeScript, and cloud web applications engineered for speed, security, and measurable conversion.',
  },
  {
    id: 'digital-marketing',
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    tagline: 'Full-funnel paid acquisition and creative testing backed by clean revenue attribution.',
    shortDescription:
      'Meta Ads, Google Ads, high-converting landing pages, and lifecycle automation engineered for predictable pipeline.',
    fullDescription:
      'Ad spend without crisp positioning and server-side conversion tracking burns budget fast. We pair disciplined media buying across Google and Meta with rapid creative iteration, dedicated landing pages, and automated CRM follow-up sequences.\n\nEvery campaign reports against qualified pipeline and net return on ad spend—never vanity impressions.',
    category: 'Growth & Marketing',
    icon: 'TrendingUp',
    deliverables: [
      'Channel audit, ICP messaging & funnel architecture',
      'Google Search, Performance Max & Meta Ads management',
      'Monthly static & short-form video creative sprints',
      'Server-side tracking (GA4, Meta CAPI, offline CRM conversions)',
      'A/B tested landing pages & email nurture flows',
      'Bi-weekly performance review with revenue attribution',
    ],
    techStack: ['Google Ads', 'Meta Ads', 'GA4', 'Meta CAPI', 'HubSpot', 'Klaviyo', 'Looker Studio'],
    outcomes: [
      '3.8x blended return on ad spend across scaling e-commerce accounts',
      '34% lower cost per qualified B2B demo in 120 days',
      'Closed-loop attribution from first click to signed invoice',
    ],
    timeline: 'Ongoing monthly sprint',
    startingPrice: 'From $3,500 / mo',
    order: 5,
    featured: true,
    published: true,
    seoTitle: 'Digital Marketing & Paid Acquisition | VendorsBrain',
    seoDescription: 'Performance-driven Google Ads, Meta Ads, creative sprints, and full-funnel attribution built for measurable pipeline.',
  },
  {
    id: 'seo',
    slug: 'seo',
    title: 'SEO & AI Search',
    tagline: 'Compounding organic visibility across Google Search and generative AI answer engines.',
    shortDescription:
      'Technical SEO audits, structured schema architecture, authoritative editorial content, and generative search optimization.',
    fullDescription:
      'Modern buyers discover vendors through both classic search results and AI-synthesized answers. We fix crawlability, internal linking, and Core Web Vitals foundations first, then deploy rich Schema.org markup and expert-grade topical clusters designed to earn high-intent clicks and authoritative citations.\n\nYou get transparent monthly tracking on non-branded impressions, qualified organic leads, and assisted pipeline.',
    category: 'Growth & Marketing',
    icon: 'SearchCheck',
    deliverables: [
      'Full technical SEO, crawl budget & Core Web Vitals audit',
      'Programmatic & editorial keyword topic architecture',
      'JSON-LD structured data (Organization, Service, FAQ, Article)',
      'On-page optimization, internal linking & content briefs',
      'AI search visibility (GEO) entity and citation structuring',
      'Google Search Console & GA4 organic revenue reporting',
    ],
    techStack: ['Google Search Console', 'GA4', 'Schema.org', 'Ahrefs', 'Screaming Frog', 'Cloudflare'],
    outcomes: [
      '+142% qualified non-branded organic traffic in 6 months',
      'Top-3 rankings for high-intent commercial category terms',
      'Consistent citations inside AI search summaries',
    ],
    timeline: '3–6+ month compounding program',
    startingPrice: 'From $2,800 / mo',
    order: 6,
    featured: true,
    published: true,
    seoTitle: 'Technical SEO & AI Search Optimization | VendorsBrain',
    seoDescription: 'Drive compounding organic demand with technical SEO, Schema.org markup, editorial content, and AI search optimization.',
  },
];

export const SEED_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'kestrel-autonomous-dispatch',
    slug: 'kestrel-autonomous-dispatch',
    title: 'Autonomous Freight Dispatch & Document Triage',
    client: 'Kestrel Logistics',
    industry: 'Supply Chain & Freight',
    category: 'AI Automation',
    mediaType: 'image',
    coverImage: GENERATED_ASSETS.logistics,
    summary:
      'Automated bill-of-lading extraction, carrier rate comparison, and exception routing across 14 regional hubs.',
    challenge:
      'Kestrel coordinators manually keyed over 1,800 PDF bills of lading and customs manifests every week, causing evening dispatch backlogs and a 6.4% billing discrepancy rate.',
    solution:
      'We engineered a multimodal extraction pipeline triggered by shared inbox and EDI webhooks. Extracted payloads are validated against Kestrel’s TMS schema, paired with carrier contract rates, and posted directly to dispatch queues—flagging only low-confidence exceptions to a 3-person review desk.',
    outcome:
      'Within 90 days of rollout, manual dispatch processing dropped by 68%, invoice discrepancies fell below 0.8%, and coordinators shifted focus to proactive carrier negotiation.',
    timeline: '6 weeks',
    primaryMetric: '-68% manual dispatch time in 90 days',
    metrics: [
      { value: '-68%', label: 'Manual triage hours' },
      { value: '0.8%', label: 'Billing discrepancy rate' },
      { value: '1,800+', label: 'Docs processed weekly' },
      { value: '6 wks', label: 'Concept to production' },
    ],
    gallery: [GENERATED_ASSETS.logistics, GENERATED_ASSETS.blogLlm],
    tags: ['AI Automation', 'Document OCR', 'TMS Integration', 'Human-in-the-Loop'],
    featured: true,
    published: true,
    order: 1,
  },
  {
    id: 'meridian-conversational-concierge',
    slug: 'meridian-conversational-concierge',
    title: 'Citation-Backed Support & Onboarding Assistant',
    client: 'Meridian Pay',
    industry: 'B2B Fintech',
    category: 'LLM Chatbots',
    mediaType: 'image',
    coverImage: GENERATED_ASSETS.fintech,
    summary:
      'Deployed a multilingual RAG assistant across web app and WhatsApp resolving tier-1 merchant queries with instant citations.',
    challenge:
      'Rapid merchant growth tripled inbound ticket volume around KYC verification, payout cutoffs, and API webhooks, stretching average first-response times past 4 hours.',
    solution:
      'VendorsBrain indexed 420 compliance articles, changelog entries, and API docs into a strictly scoped retrieval pipeline with live payout-status tool calls. Every answer links to the exact policy section and escalates sensitive disputes with a structured summary to Zendesk.',
    outcome:
      'Automated resolution reached 64% in the first 60 days, median first response fell from 4.2 hours to 11 seconds, and customer satisfaction rose to 4.8 / 5.',
    timeline: '4 weeks',
    primaryMetric: '64% tier-1 tickets auto-resolved',
    metrics: [
      { value: '64%', label: 'Deflection rate' },
      { value: '11s', label: 'Median first response' },
      { value: '4.8/5', label: 'Post-chat CSAT' },
      { value: '420', label: 'Indexed policy docs' },
    ],
    gallery: [GENERATED_ASSETS.fintech, GENERATED_ASSETS.blogLlm],
    tags: ['LLM Chatbot', 'RAG', 'WhatsApp API', 'Zendesk'],
    featured: true,
    published: true,
    order: 2,
  },
  {
    id: 'veloce-commerce-growth',
    slug: 'veloce-commerce-growth',
    title: 'Headless Storefront Rebuild & Paid Growth Engine',
    client: 'Veloce Retail',
    industry: 'Direct-to-Consumer Commerce',
    category: 'Web & App',
    mediaType: 'image',
    coverImage: GENERATED_ASSETS.ecommerce,
    summary:
      'Rebuilt a sluggish storefront in React with server-side CAPI tracking, lifting checkout conversion and paid ROAS.',
    challenge:
      'Veloce’s legacy theme took 5.8 seconds to load on mobile and lost attribution across iOS traffic, making it impossible to scale Meta and Google campaigns profitably.',
    solution:
      'We shipped a crisp, edge-cached React storefront connected to Shopify Storefront API, paired with clean server-side GA4 and Meta CAPI events, plus a monthly creative testing cadence focused on product comparison angles.',
    outcome:
      'Mobile load time dropped to 1.1 seconds, checkout conversion increased by 41%, and blended paid ROAS climbed from 2.2x to 3.8x over four months.',
    timeline: '8 weeks',
    primaryMetric: '+41% checkout conversion & 3.8x ROAS',
    metrics: [
      { value: '+41%', label: 'Checkout conversion' },
      { value: '3.8x', label: 'Blended paid ROAS' },
      { value: '1.1s', label: 'Mobile LCP' },
      { value: '97', label: 'Lighthouse score' },
    ],
    gallery: [GENERATED_ASSETS.ecommerce, GENERATED_ASSETS.blogGrowth],
    tags: ['React', 'Headless Commerce', 'Meta CAPI', 'GA4'],
    featured: true,
    published: true,
    order: 3,
  },
  {
    id: 'northstar-organic-search',
    slug: 'northstar-organic-search',
    title: 'Technical SEO & AI Search Authority Overhaul',
    client: 'Northstar Health',
    industry: 'Digital Healthcare',
    category: 'SEO',
    mediaType: 'image',
    coverImage: GENERATED_ASSETS.blogGrowth,
    summary:
      'Restructured 300+ service pages with medical schema markup and editorial clusters to capture high-intent regional search.',
    challenge:
      'Duplicate location URLs and missing structured data left Northstar buried on page three for core specialty queries.',
    solution:
      'Our SEO team consolidated canonical URLs, deployed validated FAQ and MedicalOrganization JSON-LD, and published 36 clinician-reviewed topic guides mapped to patient intent.',
    outcome:
      'Non-branded organic traffic grew 142% in six months, generating 610 additional booked consultations with zero incremental ad spend.',
    timeline: '6 months',
    primaryMetric: '+142% qualified organic traffic in 6 months',
    metrics: [
      { value: '+142%', label: 'Organic traffic lift' },
      { value: '610+', label: 'New booked consults' },
      { value: '36', label: 'Clinician-reviewed guides' },
      { value: '300+', label: 'Pages restructured' },
    ],
    gallery: [GENERATED_ASSETS.blogGrowth],
    tags: ['Technical SEO', 'JSON-LD', 'Content Strategy', 'GEO'],
    featured: false,
    published: true,
    order: 4,
  },
  {
    id: 'reel-ai-workflow-walkthrough',
    slug: 'reel-ai-workflow-walkthrough',
    title: 'Showreel: AI Agent & Dispatch Pipeline Walkthrough',
    client: 'VendorsBrain Lab',
    industry: 'Internal Engineering Demo',
    category: 'AI Automation',
    mediaType: 'video',
    coverImage: GENERATED_ASSETS.blogLlm,
    videoUrl: '',
    videoDuration: '01:45',
    summary:
      'Architectural walkthrough illustrating how an inbound PDF travels from email trigger to validated ERP record in under 12 seconds.',
    challenge: 'Stakeholders needed a clear visual blueprint showing how guardrails prevent silent AI errors in finance and logistics.',
    solution: 'Recorded an interactive step-by-step trace highlighting extraction confidence scoring, schema validation, and Slack human-in-the-loop approval.',
    outcome: 'Adopted as our flagship client kickoff demonstration—cutting discovery alignment cycles by half.',
    timeline: 'Demo reel',
    primaryMetric: '11.4s end-to-end document cycle',
    metrics: [
      { value: '11.4s', label: 'Median cycle time' },
      { value: '99.2%', label: 'Field accuracy' },
    ],
    tags: ['Video Walkthrough', 'AI Agents', 'Architecture'],
    featured: false,
    published: true,
    order: 5,
  },
  {
    id: 'reel-growth-dashboard-tour',
    slug: 'reel-growth-dashboard-tour',
    title: 'Showreel: Closed-Loop Lead & Zapier Attribution Tour',
    client: 'VendorsBrain Growth',
    industry: 'Performance Marketing',
    category: 'Digital Marketing',
    mediaType: 'video',
    coverImage: GENERATED_ASSETS.studio,
    videoUrl: '',
    videoDuration: '02:10',
    summary:
      'A concise tour of our real-time attribution pipeline connecting Meta/Google ads, Firestore leads, Zapier alerts, and CRM revenue.',
    challenge: 'Founders often lose visibility the moment an ad click turns into a WhatsApp conversation or discovery call.',
    solution: 'Demonstrates automatic webhook routing into Google Sheets, instant WhatsApp team alerts, and offline conversion feedback to ad networks.',
    outcome: 'Provides marketing teams with daily clarity on cost per qualified opportunity rather than raw lead counts.',
    timeline: 'Demo reel',
    primaryMetric: '100% closed-loop lead tracking',
    metrics: [
      { value: '<3s', label: 'Webhook alert speed' },
      { value: '100%', label: 'CRM sync coverage' },
    ],
    tags: ['Video Walkthrough', 'Zapier', 'Attribution'],
    featured: false,
    published: true,
    order: 6,
  },
];

export const SEED_POSTS: BlogPost[] = [
  {
    id: 'production-rag-without-hallucinations',
    slug: 'production-rag-without-hallucinations',
    title: 'How to Ship a Production RAG Chatbot Without Hallucinations',
    excerpt:
      'A practical architecture checklist covering chunking strategy, citation enforcement, evaluation harnesses, and graceful escalation.',
    content: `<p>Every week, teams spin up a promising chatbot demo in an afternoon—only to stall when legal and operations ask a simple question: <em>“How do we prove it won’t invent a refund policy?”</em></p>
<h2>1. Treat Retrieval as an Engineering Problem</h2>
<p>Most hallucinations stem from missing or noisy context rather than model weakness. Split documents along semantic boundaries (headings, tables, policy clauses), preserve document titles inside every chunk, and combine hybrid vector plus keyword search so exact SKU codes and contract IDs never slip through.</p>
<h2>2. Enforce Grounded Citations and Abstention</h2>
<p>Instruct the assistant to cite the exact source chunk for every factual statement. Equally important, train and prompt it to say <strong>“I don’t have confirmed information on that—let me connect you with a specialist”</strong> whenever retrieval similarity falls below your threshold.</p>
<blockquote>A chatbot that escalates gracefully on 15% of tricky edge cases builds far more trust than one that guesses confidently on 100%.</blockquote>
<h2>3. Automate Evaluation Before Every Prompt Edit</h2>
<ul>
<li>Maintain a golden dataset of at least 50 real customer questions, including adversarial and out-of-scope prompts.</li>
<li>Score faithfulness, citation accuracy, and tool-call validity on every release candidate.</li>
<li>Log escalation reasons weekly so your team turns repeated gaps into crisp knowledge base updates.</li>
</ul>
<p>When paired with direct CRM logging and live tool calls, a disciplined RAG assistant becomes one of the fastest-payback investments an operations team can make.</p>`,
    category: 'AI Engineering',
    coverImage: GENERATED_ASSETS.blogLlm,
    authorName: 'Arjun Mehta',
    authorRole: 'Principal AI Architect',
    readTime: '6 min read',
    publishedDate: 'Dec 10, 2026',
    seoTitle: 'Ship a Production RAG Chatbot Without Hallucinations | VendorsBrain',
    seoDescription: 'Learn the exact retrieval, citation, abstention, and evaluation patterns VendorsBrain uses to deploy reliable LLM chatbots.',
    published: true,
  },
  {
    id: 'zapier-firestore-lead-engine',
    slug: 'zapier-firestore-lead-engine',
    title: 'Building a Zero-Leak Lead Engine with Firestore and Zapier',
    excerpt:
      'Why responding inside five minutes multiplies close rates—and how to wire instant WhatsApp alerts, Google Sheets logs, and auto-replies.',
    content: `<p>B2B buyers rarely submit a single contact form. They request consultations from two or three agencies in the same sitting. The first team to respond with context consistently sets the evaluation bar.</p>
<h2>Why Database + Webhook Beats Email Alone</h2>
<p>Sending contact form submissions straight to a shared inbox guarantees that high-value inquiries get buried beneath newsletters and spam. Storing every validated submission in Firestore gives you a durable audit trail and status pipeline (<em>New → Contacted → Closed</em>), while firing a server-side webhook triggers instant parallel actions in Zapier.</p>
<h2>The Four-Step Zap We Deploy for Clients</h2>
<ol>
<li><strong>Catch Hook:</strong> Receive the sanitized JSON payload from a server-side endpoint so your webhook secret stays hidden and spam honeypots are stripped first.</li>
<li><strong>Instant Team Alert:</strong> Ping Slack or WhatsApp with the prospect’s name, company, service, budget, and preferred discovery call slot.</li>
<li><strong>Google Sheets / CRM Sync:</strong> Append a structured row for weekly reporting alongside your existing pipeline tracker.</li>
<li><strong>Contextual Auto-Reply:</strong> Send a warm, plain-text email confirming the exact service requested and expected reply window.</li>
</ol>
<p>Combined with strict client and server validation, this pipeline removes manual copy-pasting and gives every inbound prospect an immediate executive experience.</p>`,
    category: 'Automation',
    coverImage: GENERATED_ASSETS.logistics,
    authorName: 'Clara Lindholm',
    authorRole: 'Head of Automation',
    readTime: '5 min read',
    publishedDate: 'Dec 02, 2026',
    seoTitle: 'Zero-Leak Lead Engine with Firestore & Zapier | VendorsBrain',
    seoDescription: 'Wire Firestore and Zapier webhooks for instant WhatsApp alerts, Google Sheets syncing, and personalized auto-replies.',
    published: true,
  },
  {
    id: 'technical-seo-for-ai-search',
    slug: 'technical-seo-for-ai-search',
    title: 'Technical SEO in the Era of AI Answer Engines',
    excerpt:
      'Structured data, entity clarity, and measurable proof—what actually drives citations and qualified organic pipeline today.',
    content: `<p>Search behavior has shifted from ten blue links to blended results powered by generative summaries. The good news: the fundamentals of great technical SEO still do the heavy lifting, with a sharper premium on clarity and verifiable evidence.</p>
<h2>Make Entities Unambiguous with JSON-LD</h2>
<p>Search engines and answer models rely heavily on structured markup to connect your brand, services, authors, and FAQs. Every commercial page should ship valid <code>Organization</code>, <code>Service</code>, <code>FAQPage</code>, or <code>Article</code> schema that matches the visible copy on the page.</p>
<h2>Write for Decisions, Not Word Count</h2>
<p>Padded 3,000-word introductions lose both humans and summarizers. Lead with concrete answers, real timelines, transparent scoping criteria, and quantified case study results with explicit units and timeframes.</p>
<ul>
<li>Keep URLs clean, semantic, and canonicalized.</li>
<li>Ensure core pages hit sub-2.5s Largest Contentful Paint on mobile.</li>
<li>Maintain an accurate <code>sitemap.xml</code> and clean <code>robots.txt</code>.</li>
</ul>`,
    category: 'Growth & SEO',
    coverImage: GENERATED_ASSETS.blogGrowth,
    authorName: 'Daniel Okafor',
    authorRole: 'Director of Growth',
    readTime: '4 min read',
    publishedDate: 'Nov 24, 2026',
    seoTitle: 'Technical SEO for AI Answer Engines | VendorsBrain',
    seoDescription: 'How structured data, entity clarity, and concrete proof earn rankings and citations in modern AI-assisted search.',
    published: true,
  },
  {
    id: 'measuring-roi-before-building-ai',
    slug: 'measuring-roi-before-building-ai',
    title: 'The 15-Minute Framework for Scoring AI Automation ROI',
    excerpt:
      'Stop funding novelty pilots. Prioritize workflows with clear weekly volume, repeatable rules, and measurable payback inside 90 days.',
    content: `<p>Before writing a single line of agent code, ask every department lead to list their three most repetitive weekly workflows. Then score each one across four plain variables: weekly volume, minutes per unit, error cost, and system accessibility.</p>
<h2>Start Where Pain Is Boring and Frequent</h2>
<p>Invoice reconciliation, shipment exception notices, support triage, and CRM enrichment rarely make flashy keynote slides—yet they routinely pay for themselves inside two months.</p>
<p>At VendorsBrain, every engagement starts with a scoped baseline measurement so your leadership team can verify real hours saved and revenue unlocked after launch.</p>`,
    category: 'Strategy',
    coverImage: '',
    authorName: 'Nadia Benali',
    authorRole: 'Managing Partner',
    readTime: '4 min read',
    publishedDate: 'Nov 14, 2026',
    seoTitle: '15-Minute AI Automation ROI Framework | VendorsBrain',
    seoDescription: 'A pragmatic scoring formula to pick high-payback AI automation workflows before investing in engineering.',
    published: true,
  },
];

export const SEED_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-kestrel',
    author: 'Marcus Vance',
    role: 'VP of Operations',
    company: 'Kestrel Logistics',
    quote:
      'Before VendorsBrain, our dispatch desk spent every evening re-keying freight manifests with a 6% billing error rate. Their automated extraction pipeline cut manual processing by 68% within ninety days and paid for itself in the first quarter.',
    outcomeMetric: '-68% manual dispatch hours',
    order: 1,
    published: true,
  },
  {
    id: 't-meridian',
    author: 'Priya Subramanian',
    role: 'Head of Merchant Support',
    company: 'Meridian Pay',
    quote:
      'We were hesitant to put an LLM in front of regulated fintech merchants. VendorsBrain built a citation-backed assistant with strict escalation guardrails—now 64% of tier-1 tickets resolve in seconds while CSAT climbed to 4.8.',
    outcomeMetric: '64% auto-resolution · 4.8 CSAT',
    order: 2,
    published: true,
  },
  {
    id: 't-veloce',
    author: 'Hannah Lindqvist',
    role: 'Chief Growth Officer',
    company: 'Veloce Retail',
    quote:
      'Instead of pitching ads alone, they rebuilt our slow storefront, repaired our server-side attribution, and aligned creative sprints to real margin. Checkout conversion jumped 41% and blended ROAS moved from 2.2x to 3.8x.',
    outcomeMetric: '+41% checkout conversion',
    order: 3,
    published: true,
  },
  {
    id: 't-northstar',
    author: 'Dr. Thomas Gallagher',
    role: 'Managing Director',
    company: 'Northstar Health',
    quote:
      'Their technical SEO overhaul cleaned up years of duplicate pages and deployed structured schema across our entire clinic network. Organic bookings grew 142% over six months with clear monthly reporting.',
    outcomeMetric: '+142% organic traffic',
    order: 4,
    published: true,
  },
];

export const SEED_FAQS: FaqItem[] = [
  {
    id: 'faq-timeline',
    question: 'How quickly can VendorsBrain take an AI automation or chatbot live?',
    answer:
      'Focused single-workflow automations and RAG chatbot integrations typically launch in 2 to 5 weeks, including architecture review, guardrails, evaluation testing, and team handover. Larger multi-system web platforms ship in 4 to 10 weeks with weekly staging previews.',
    category: 'Delivery',
    order: 1,
    published: true,
  },
  {
    id: 'faq-ownership',
    question: 'Do we own the code, prompts, and workflows you build?',
    answer:
      'Yes—100%. Every repository, prompt template, automation blueprint, Firestore schema, and ad account stays inside your organization’s cloud infrastructure with zero proprietary lock-in.',
    category: 'Ownership',
    order: 2,
    published: true,
  },
  {
    id: 'faq-security',
    question: 'How do you protect sensitive customer and company data?',
    answer:
      'We connect to enterprise AI endpoints with zero-data-retention terms, keep all API keys and webhook secrets strictly server-side, apply role-based access controls and Firestore security rules, and sanitize all inputs and outputs.',
    category: 'Security',
    order: 3,
    published: true,
  },
  {
    id: 'faq-stack',
    question: 'Can you integrate with our existing CRM, ERP, and Zapier stack?',
    answer:
      'Yes. We routinely integrate with HubSpot, Salesforce, Shopify, Stripe, Zendesk, Slack, WhatsApp Business API, Google Workspace, Zapier, Make, n8n, and custom REST/GraphQL backends.',
    category: 'Integrations',
    order: 4,
    published: true,
  },
  {
    id: 'faq-pricing',
    question: 'How are engagements structured and priced?',
    answer:
      'You can start with a fixed-scope Focused Sprint (from $5k–$15k), retain a Dedicated Squad for continuous engineering and growth ($8k–$18k/month), or partner on an Enterprise transformation roadmap tailored to your milestones.',
    category: 'Pricing',
    order: 5,
    published: true,
  },
  {
    id: 'faq-support',
    question: 'What happens after launch?',
    answer:
      'Every project includes a 30-day warranty covering bug fixes and monitoring adjustments, plus complete documentation. Many clients transition to a lightweight monthly optimization retainer for ongoing model tuning, creative testing, and new workflows.',
    category: 'Support',
    order: 6,
    published: true,
  },
];

export const SOCIAL_FEED_POSTS: SocialFeedPost[] = [
  {
    id: 'soc-1',
    platform: 'LinkedIn',
    handle: 'VendorsBrain',
    date: '2 days ago',
    caption:
      'How we helped Kestrel Logistics cut manual freight manifest processing by 68% in 90 days—using hybrid OCR, strict schema validation, and a one-click Slack exception queue.',
    image: GENERATED_ASSETS.logistics,
    accent: 'violet',
    likes: 348,
    comments: 29,
    urlKey: 'linkedin',
  },
  {
    id: 'soc-2',
    platform: 'Instagram',
    handle: '@vendorsbrain',
    date: '5 days ago',
    caption:
      'Inside the architecture of a zero-hallucination RAG assistant: hybrid retrieval, source citations on every claim, and warm agent handoff when confidence dips.',
    image: GENERATED_ASSETS.blogLlm,
    accent: 'cyan',
    likes: 612,
    comments: 41,
    urlKey: 'instagram',
  },
  {
    id: 'soc-3',
    platform: 'LinkedIn',
    handle: 'VendorsBrain',
    date: '1 week ago',
    caption:
      'Why we pair every website rebuild with server-side CAPI tracking and instant Zapier lead routing: faster pages plus sub-5-minute follow-up is the highest-leverage conversion combo.',
    image: GENERATED_ASSETS.ecommerce,
    accent: 'lime',
    likes: 274,
    comments: 18,
    urlKey: 'linkedin',
  },
  {
    id: 'soc-4',
    platform: 'Instagram',
    handle: '@vendorsbrain',
    date: '2 weeks ago',
    caption:
      'Evening sprint review at the studio. Wrapping a 4-week multilingual merchant concierge before moving straight into Q1 technical SEO benchmarks.',
    image: GENERATED_ASSETS.fintech,
    accent: 'violet',
    likes: 489,
    comments: 33,
    urlKey: 'instagram',
  },
];

export const ENGAGEMENT_MODELS = [
  {
    id: 'sprint',
    name: 'Focused Sprint',
    audience: 'For single-workflow automation or MVP launch',
    price: '$5k – $15k',
    cadence: 'Fixed scope · 2–5 weeks',
    description:
      'Validate and ship one high-impact AI automation, grounded LLM chatbot, API integration, or conversion landing page with clear ROI tracking.',
    budgetParam: '$5k – $15k',
    highlighted: false,
    items: [
      '1 core production workflow or web module',
      'Architecture & data-contract blueprint',
      'End-to-end QA, security rules & docs',
      'Weekly async Loom & staging demos',
      '30-day post-launch warranty',
    ],
  },
  {
    id: 'squad',
    name: 'Dedicated Squad',
    audience: 'For scaling operations & growth teams',
    price: '$15k – $50k',
    cadence: 'Project or monthly retainer',
    description:
      'Embed a cross-functional pod (AI engineer, full-stack builder, and growth strategist) shipping multi-system platforms and paid/SEO pipelines.',
    budgetParam: '$15k – $50k',
    highlighted: true,
    items: [
      'Multi-system AI + API + web engineering',
      'Custom admin CMS & analytics dashboards',
      'Google/Meta Ads or technical SEO sprints',
      'Dedicated Slack channel & bi-weekly reviews',
      'Continuous eval tuning & SLA support',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise Partner',
    audience: 'For multi-department transformation',
    price: '$50k – $150k+',
    cadence: 'Quarterly roadmap · Custom SLA',
    description:
      'Co-architect your organization’s internal AI backbone across operations, support, finance, and acquisition with governance and executive training.',
    budgetParam: '$50k – $150k+',
    highlighted: false,
    items: [
      'Cross-department automation roadmap',
      'Private cloud deployment & compliance review',
      'Custom model evaluations & guardrails',
      'Executive workshops & internal upskilling',
      'Priority incident response & governance',
    ],
  },
];

export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Audit & Architecture',
    duration: 'Week 1',
    description:
      'We map your existing stack, quantify bottlenecks, and deliver a concrete technical blueprint with fixed milestones and payback targets.',
  },
  {
    number: '02',
    title: 'Rapid Prototype',
    duration: 'Week 2',
    description:
      'You test a working prototype wired to real sample data, verifying prompt accuracy, UX clarity, and edge-case escalations early.',
  },
  {
    number: '03',
    title: 'Production Integration',
    duration: 'Weeks 3–5',
    description:
      'We harden authentication, security rules, retries, webhook alerts, and analytics before deploying seamlessly into your live environment.',
  },
  {
    number: '04',
    title: 'Measure & Scale',
    duration: 'Ongoing',
    description:
      'Track hours saved, deflection rate, and attributed revenue. We tune prompts, expand workflows, and compound performance each sprint.',
  },
];
