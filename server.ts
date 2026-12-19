import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'node:fs';
import { isIP } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

// Lightweight in-memory rate limit for webhook endpoint (per IP)
const rateBucket = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 15;
const RATE_MAX_ENTRIES = 1000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (rateBucket.size > RATE_MAX_ENTRIES) {
    for (const [key, val] of rateBucket) {
      if (now > val.resetAt) rateBucket.delete(key);
    }
  }
  const entry = rateBucket.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX;
}

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map((p) => Number(p));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0 && (parts[2] === 0 || parts[2] === 2)) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const rawHost = parsed.hostname.toLowerCase();
    // Node's URL.hostname retains square brackets around IPv6 literals.
    const host = (rawHost.startsWith('[') && rawHost.endsWith(']') ? rawHost.slice(1, -1) : rawHost).split('%')[0];
    const normalized = host.replace(/\.+$/, '');
    if (!normalized) return false;
    if (
      normalized === 'localhost' ||
      normalized.endsWith('.localhost') ||
      normalized.endsWith('.local') ||
      normalized.endsWith('.internal')
    ) {
      return false;
    }

    const ipVer = isIP(normalized);
    if (ipVer === 4) return !isPrivateIpv4(normalized);
    if (ipVer === 6) {
      if (
        normalized === '::' ||
        normalized === '::1' ||
        normalized.startsWith('::ffff:') ||
        normalized.startsWith('0:0:0:0:0:ffff:') ||
        normalized.startsWith('0:0:0:0:0:0:0:') ||
        normalized.startsWith('64:ff9b::') ||
        /^f[cd][0-9a-f]{2}:/.test(normalized) ||
        /^fe[89ab][0-9a-f]?:/.test(normalized) ||
        /^ff[0-9a-f]{2}:/.test(normalized)
      ) {
        return false;
      }
      return true;
    }

    // Reject numeric/octal/hex IPv4 shorthand that slipped past normalization.
    if (/^(?:0x[0-9a-f]+|\d+)(?:\.(?:0x[0-9a-f]+|\d+))*$/i.test(normalized)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function resolveBaseUrl(req: Request): string {
  const configured = process.env.APP_URL;
  const candidate =
    configured && configured !== 'MY_APP_URL'
      ? configured
      : `${req.protocol}://${req.get('host') || 'localhost'}`;
  const stripped = candidate.replace(/[\r\n\s&<>"']/g, '').replace(/\/+$/, '');
  try {
    const parsed = new URL(stripped);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
    }
  } catch {
    // fall through to safe default
  }
  return 'https://vendorsbrain.com';
}

async function postWebhookWithRetry(url: string, payload: Record<string, unknown>): Promise<boolean> {
  const body = JSON.stringify(payload);
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        redirect: 'manual',
        signal: controller.signal,
      });
      if (res.ok) return true;
      // Only retry transient 5xx responses, not 3xx redirects or 4xx rejections.
      if (res.status < 500 || res.status >= 600 || attempt === 1) return false;
    } catch {
      if (attempt === 1) return false;
    } finally {
      clearTimeout(timeout);
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return false;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[0-9\s().-]{7,25}$/;

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Security headers (omit X-Frame-Options to remain compatible with embedded preview)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
  });

  app.use(express.json({ limit: '32kb' }));
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({ ok: false, forwarded: false, error: 'Malformed JSON body.' });
      return;
    }
    next(err);
  });

  // Server-side Zapier webhook forwarder (keeps ZAPIER_WEBHOOK_URL secret and avoids CORS)
  app.post('/api/leads/webhook', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({ ok: false, forwarded: false, error: 'Too many requests. Please try again shortly.' });
      return;
    }

    if (!req.is('application/json')) {
      res.status(415).json({ ok: false, forwarded: false, error: 'Content-Type must be application/json.' });
      return;
    }

    const body = (req.body && typeof req.body === 'object' && !Array.isArray(req.body))
      ? (req.body as Record<string, unknown>)
      : {};
    // Honeypot check
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(200).json({ ok: true, forwarded: false });
      return;
    }

    const name = cleanText(body.name, 120);
    const email = cleanText(body.email, 180);
    const phone = cleanText(body.phone, 40);
    const company = cleanText(body.company, 140);
    const service = cleanText(body.service, 120);
    const budget = cleanText(body.budget, 80);
    const message = cleanText(body.message, 4000);
    const preferredSlot = cleanText(body.preferredSlot, 80);
    const leadId = cleanText(body.leadId, 128);
    const sourcePage = cleanText(body.sourcePage, 120) || '/contact';

    if (
      name.length < 2 ||
      !EMAIL_RE.test(email) ||
      (phone.length > 0 && !PHONE_RE.test(phone)) ||
      service.length < 2 ||
      message.length < 5
    ) {
      res.status(400).json({ ok: false, forwarded: false, error: 'Invalid lead payload.' });
      return;
    }

    const webhookUrl = (process.env.ZAPIER_WEBHOOK_URL || '').trim();
    if (!webhookUrl) {
      res.status(200).json({ ok: true, forwarded: false, reason: 'webhook_not_configured' });
      return;
    }

    if (!isSafeWebhookUrl(webhookUrl)) {
      res.status(500).json({ ok: false, forwarded: false, error: 'Configured webhook URL is not a valid HTTPS endpoint.' });
      return;
    }

    const payload = {
      event: 'vendorsbrain.lead.created',
      submittedAt: new Date().toISOString(),
      leadId,
      name,
      email,
      phone,
      company,
      service,
      budget,
      preferredSlot,
      message,
      sourcePage,
      status: 'New',
    };

    const forwarded = await postWebhookWithRetry(webhookUrl, payload);
    res.status(200).json(
      forwarded ? { ok: true, forwarded: true } : { ok: true, forwarded: false, reason: 'webhook_delivery_failed' },
    );
  });

  // Dynamic robots.txt and sitemap.xml reflecting APP_URL
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = resolveBaseUrl(req);
    const routes = [
      '/',
      '/services/ai-automation',
      '/services/llm-chatbot-integration',
      '/services/api-integration',
      '/services/web-app-development',
      '/services/digital-marketing',
      '/services/seo',
      '/portfolio',
      '/portfolio/kestrel-autonomous-dispatch',
      '/portfolio/meridian-conversational-concierge',
      '/portfolio/veloce-commerce-growth',
      '/portfolio/northstar-organic-search',
      '/portfolio/reel-ai-workflow-walkthrough',
      '/portfolio/reel-growth-dashboard-tour',
      '/blog',
      '/blog/production-rag-without-hallucinations',
      '/blog/zapier-firestore-lead-engine',
      '/blog/technical-seo-for-ai-search',
      '/blog/measuring-roi-before-building-ai',
      '/about',
      '/contact',
    ];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...routes.map((r) => `  <url><loc>${baseUrl}${r}</loc><changefreq>${r === '/' ? 'weekly' : 'monthly'}</changefreq><priority>${r === '/' ? '1.0' : '0.8'}</priority></url>`),
      '</urlset>',
    ].join('\n');
    res.type('application/xml').send(xml);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false, maxAge: '1h' }));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VendorsBrain server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
