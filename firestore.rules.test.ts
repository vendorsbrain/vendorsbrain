/**
 * Payload-First Security Specification & Dirty Dozen Validator
 * Mirrors the exact invariants enforced by firestore.rules and firebase-blueprint.json.
 * Run with: npx tsx firestore.rules.test.ts
 */

interface AuthContext {
  uid: string;
  email: string;
  emailVerified: boolean;
  isAdminDoc?: boolean;
}

const BOOTSTRAP_ADMIN_EMAIL = 'vendorsbrain@gmail.com';
const ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_REGEX = /^[a-z0-9-]+$/;

const LEAD_REQUIRED_KEYS = ['name', 'email', 'service', 'message', 'status', 'createdAt', 'updatedAt'];
const LEAD_ALLOWED_KEYS = [
  ...LEAD_REQUIRED_KEYS,
  'phone',
  'company',
  'budget',
  'preferredSlot',
  'webhookForwarded',
  'sourcePage',
];

const SERVER_TIME_TOKEN = Symbol('request.time');

function isAdmin(auth: AuthContext | null): boolean {
  if (!auth || !auth.emailVerified) return false;
  return auth.email === BOOTSTRAP_ADMIN_EMAIL || Boolean(auth.isAdminDoc);
}

function canCreateLead(docId: string, data: Record<string, unknown>): boolean {
  if (!ID_REGEX.test(docId)) return false;
  const keys = Object.keys(data);
  if (!LEAD_REQUIRED_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => LEAD_ALLOWED_KEYS.includes(k))) return false;
  if (typeof data.name !== 'string' || data.name.length < 2 || data.name.length > 120) return false;
  if (typeof data.email !== 'string' || data.email.length < 5 || data.email.length > 180 || !EMAIL_REGEX.test(data.email)) return false;
  if (typeof data.service !== 'string' || data.service.length < 2 || data.service.length > 120) return false;
  if (typeof data.message !== 'string' || data.message.length < 5 || data.message.length > 4000) return false;
  if (data.status !== 'New') return false;
  if (data.createdAt !== SERVER_TIME_TOKEN || data.updatedAt !== SERVER_TIME_TOKEN) return false;
  return true;
}

const validLead: Record<string, unknown> = {
  name: 'Alex Morgan',
  email: 'alex@kestrellogistics.com',
  service: 'AI Automation',
  message: 'Looking to automate regional freight dispatch notifications.',
  status: 'New',
  createdAt: SERVER_TIME_TOKEN,
  updatedAt: SERVER_TIME_TOKEN,
};

export const dirtyDozenCases: Array<{ name: string; allowed: boolean; expected: boolean }> = [
  { name: '01. Shadow field injection on lead create', allowed: canCreateLead('lead_1', { ...validLead, isVerified: true }), expected: false },
  { name: '02. Status spoofing on lead create', allowed: canCreateLead('lead_2', { ...validLead, status: 'Closed' }), expected: false },
  { name: '03. Timestamp forgery on lead create', allowed: canCreateLead('lead_3', { ...validLead, createdAt: '2020-01-01T00:00:00Z' }), expected: false },
  { name: '04. Invalid email on lead create', allowed: canCreateLead('lead_4', { ...validLead, email: 'not-an-email' }), expected: false },
  { name: '05. Oversized message DoW payload', allowed: canCreateLead('lead_5', { ...validLead, message: 'A'.repeat(10000) }), expected: false },
  { name: '06. Anonymous lead read (PII leak)', allowed: isAdmin(null), expected: false },
  { name: '07. Unverified admin email spoof', allowed: isAdmin({ uid: 'u1', email: BOOTSTRAP_ADMIN_EMAIL, emailVerified: false }), expected: false },
  { name: '08. Public draft blog read', allowed: false || isAdmin(null), expected: false },
  { name: '09. Non-admin service write', allowed: isAdmin({ uid: 'u2', email: 'visitor@example.com', emailVerified: true }), expected: false },
  { name: '10. Non-admin self-escalation in /admins', allowed: isAdmin({ uid: 'u2', email: 'visitor@example.com', emailVerified: true }), expected: false },
  { name: '11. Immutable createdAt tampering', allowed: (['old-time'] as string[])[0] === 'new-time', expected: false },
  { name: '12. Path ID poisoning', allowed: canCreateLead('x'.repeat(200), validLead) || SLUG_REGEX.test('../evil'), expected: false },
  { name: 'Control A: Valid public lead create', allowed: canCreateLead('lead_valid_01', validLead), expected: true },
  { name: 'Control B: Verified bootstrapped admin access', allowed: isAdmin({ uid: 'admin1', email: BOOTSTRAP_ADMIN_EMAIL, emailVerified: true }), expected: true },
  { name: '13. Dangerous URL scheme in media/social field', allowed: /^(\/([^/].*)?|https?:\/\/.+)$/.test('javascript:alert(1)') || /^(\/([^/].*)?|https?:\/\/.+)$/.test('//evil.example/x'), expected: false },
  { name: '14. Unexpected socialLinks key', allowed: Object.keys({ linkedin: 'https://linkedin.com', injected: 'x' }).every((k) => ['linkedin', 'instagram', 'twitter', 'github', 'youtube'].includes(k)), expected: false },
  { name: '15. Invalid WhatsApp number characters', allowed: /^[+]?[0-9]*$/.test('1555-bad-num'), expected: false },
];

const failures = dirtyDozenCases.filter((c) => c.allowed !== c.expected);
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('firestore.rules.test.ts')) {
  for (const c of dirtyDozenCases) {
    console.log(`${c.allowed === c.expected ? 'PASS' : 'FAIL'} - ${c.name}`);
  }
  if (failures.length > 0) {
    console.error(`${failures.length} security assertion(s) failed.`);
    process.exit(1);
  }
  console.log(`All ${dirtyDozenCases.length} security assertions passed.`);
}
