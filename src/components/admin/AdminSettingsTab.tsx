import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, OperationType } from '../../firebase';
import { DEFAULT_SITE_SETTINGS } from '../../data/seedData';
import type { SiteSettings } from '../../types';
import { EMAIL_REGEX, sanitizeText } from '../../utils/sanitize';
import { adminInputClass, adminLabelClass, ImageUploadField, isSafeAdminUrl, runFirestoreOp } from './AdminShared';

export function AdminSettingsTab({
  settings,
  onReload,
  onNotify,
}: {
  settings: SiteSettings;
  onReload: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [trustedText, setTrustedText] = useState((settings.trustedBy || []).join(', '));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
    setTrustedText((settings.trustedBy || []).join(', '));
  }, [settings]);

  const editableStats = Array.from({ length: 4 }, (_, i) => ({
    value: form.heroStats?.[i]?.value ?? DEFAULT_SITE_SETTINGS.heroStats?.[i]?.value ?? 0,
    prefix: form.heroStats?.[i]?.prefix ?? DEFAULT_SITE_SETTINGS.heroStats?.[i]?.prefix ?? '',
    suffix: form.heroStats?.[i]?.suffix ?? DEFAULT_SITE_SETTINGS.heroStats?.[i]?.suffix ?? '',
    decimals: form.heroStats?.[i]?.decimals ?? DEFAULT_SITE_SETTINGS.heroStats?.[i]?.decimals ?? 0,
    label: form.heroStats?.[i]?.label ?? DEFAULT_SITE_SETTINGS.heroStats?.[i]?.label ?? '',
  }));

  const updateStat = (index: number, patch: Partial<NonNullable<SiteSettings['heroStats']>[number]>) => {
    const next = editableStats.map((s, i) => (i === index ? { ...s, ...patch } : s));
    setForm({ ...form, heroStats: next });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const contactEmail = sanitizeText(form.contactEmail, 180);
    if (!EMAIL_REGEX.test(contactEmail)) {
      onNotify('Please enter a valid contact email.', true);
      return;
    }

    const logoUrl = sanitizeText(form.logoUrl || '', 1000);
    const ogImage = sanitizeText(form.ogImage || '', 1000);
    const socialLinks = {
      linkedin: sanitizeText(form.socialLinks?.linkedin || '', 300),
      instagram: sanitizeText(form.socialLinks?.instagram || '', 300),
      twitter: sanitizeText(form.socialLinks?.twitter || '', 300),
      github: sanitizeText(form.socialLinks?.github || '', 300),
      youtube: sanitizeText(form.socialLinks?.youtube || '', 300),
    };

    const allUrls = [logoUrl, ogImage, ...Object.values(socialLinks)];
    if (allUrls.some((u) => !isSafeAdminUrl(u))) {
      onNotify('All logo, image, and social URLs must start with https://, http://, or /.', true);
      return;
    }

    const rawWa = sanitizeText(form.whatsappNumber || '', 30);
    const whatsappNumber = `${rawWa.startsWith('+') ? '+' : ''}${rawWa.replace(/\D/g, '')}`.slice(0, 30);

    const trustedBy = trustedText
      .split(',')
      .map((s) => sanitizeText(s, 80))
      .filter(Boolean)
      .slice(0, 10);

    const heroStats = editableStats
      .map((s) => ({
        value: Number(s.value) || 0,
        prefix: sanitizeText(s.prefix || '', 10),
        suffix: sanitizeText(s.suffix || '', 10),
        decimals: Math.max(0, Math.min(3, Math.floor(Number(s.decimals) || 0))),
        label: sanitizeText(s.label, 80),
      }))
      .filter((s) => s.label.length > 0);

    const payload = {
      brandName: sanitizeText(form.brandName, 80) || 'VendorsBrain',
      logoUrl,
      heroHeadline: sanitizeText(form.heroHeadline, 160),
      heroSubheadline: sanitizeText(form.heroSubheadline, 500),
      heroCtaLabel: sanitizeText(form.heroCtaLabel || 'Book a Free Consultation', 60),
      heroStats,
      trustedBy,
      aboutHeadline: sanitizeText(form.aboutHeadline || '', 200),
      aboutStory: sanitizeText(form.aboutStory || '', 4000),
      finalCtaHeadline: sanitizeText(form.finalCtaHeadline || '', 200),
      finalCtaSubheadline: sanitizeText(form.finalCtaSubheadline || '', 400),
      contactEmail,
      contactPhone: sanitizeText(form.contactPhone || '', 60),
      whatsappNumber,
      whatsappPrefill: sanitizeText(form.whatsappPrefill || '', 300),
      address: sanitizeText(form.address || '', 240),
      footerTagline: sanitizeText(form.footerTagline || '', 240),
      socialLinks,
      seoTitle: sanitizeText(form.seoTitle, 160),
      seoDescription: sanitizeText(form.seoDescription, 320),
      ogImage,
      updatedAt: serverTimestamp(),
    };

    setSaving(true);
    await runFirestoreOp(OperationType.WRITE, 'site_settings/global', onNotify, async () => {
      await setDoc(doc(db, 'site_settings', 'global'), payload);
      await onReload();
      onNotify('Site settings saved to Firestore.');
    });
    setSaving(false);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="rounded-2xl border border-[#2F3038] bg-[#0E1020] p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-[#EDEEF5]">Brand &amp; Hero Content</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={adminLabelClass}>Brand name</label>
            <input required maxLength={80} value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} className={adminInputClass} />
          </div>
          <div>
            <label className={adminLabelClass}>Hero CTA button label</label>
            <input maxLength={60} value={form.heroCtaLabel || ''} onChange={(e) => setForm({ ...form, heroCtaLabel: e.target.value })} className={adminInputClass} />
          </div>
        </div>
        <ImageUploadField label="Custom logo URL (leave blank to use default neural SVG)" value={form.logoUrl || ''} onChange={(v) => setForm({ ...form, logoUrl: v })} folder="brand" />
        <div>
          <label className={adminLabelClass}>Hero headline</label>
          <input required maxLength={160} value={form.heroHeadline} onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })} className={adminInputClass} />
        </div>
        <div>
          <label className={adminLabelClass}>Hero subheadline</label>
          <textarea required maxLength={500} rows={2} value={form.heroSubheadline} onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })} className={adminInputClass} />
        </div>
        <div>
          <label className={adminLabelClass}>Trusted-by client names (comma separated)</label>
          <input maxLength={800} value={trustedText} onChange={(e) => setTrustedText(e.target.value)} className={adminInputClass} />
        </div>
        <div className="pt-2 space-y-3">
          <p className={adminLabelClass}>Hero animated counters (4 slots)</p>
          <div className="grid grid-cols-1 gap-3">
            {editableStats.map((stat, idx) => (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-12 gap-2.5 p-3 rounded-xl bg-[#07080F] border border-[#2F3038]">
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[11px] text-[#ABAAB5] mb-1">Value</label>
                  <input
                    type="number"
                    step="any"
                    aria-label={`Stat ${idx + 1} value`}
                    value={stat.value}
                    onChange={(e) => updateStat(idx, { value: Number(e.target.value) })}
                    className={adminInputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[11px] text-[#ABAAB5] mb-1">Prefix</label>
                  <input
                    maxLength={10}
                    aria-label={`Stat ${idx + 1} prefix`}
                    value={stat.prefix}
                    onChange={(e) => updateStat(idx, { prefix: e.target.value })}
                    placeholder="$"
                    className={adminInputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[11px] text-[#ABAAB5] mb-1">Suffix</label>
                  <input
                    maxLength={10}
                    aria-label={`Stat ${idx + 1} suffix`}
                    value={stat.suffix}
                    onChange={(e) => updateStat(idx, { suffix: e.target.value })}
                    placeholder="+, %, M"
                    className={adminInputClass}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[11px] text-[#ABAAB5] mb-1">Decimals</label>
                  <input
                    type="number"
                    min={0}
                    max={3}
                    aria-label={`Stat ${idx + 1} decimals`}
                    value={stat.decimals}
                    onChange={(e) => updateStat(idx, { decimals: Number(e.target.value) })}
                    className={adminInputClass}
                  />
                </div>
                <div className="col-span-2 sm:col-span-4">
                  <label className="block font-mono text-[11px] text-[#ABAAB5] mb-1">Label</label>
                  <input
                    maxLength={80}
                    aria-label={`Stat ${idx + 1} label`}
                    value={stat.label}
                    onChange={(e) => updateStat(idx, { label: e.target.value })}
                    placeholder="AI systems deployed"
                    className={adminInputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2F3038] bg-[#0E1020] p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-[#EDEEF5]">About &amp; Final CTA</h3>
        <div>
          <label className={adminLabelClass}>About headline</label>
          <input maxLength={200} value={form.aboutHeadline || ''} onChange={(e) => setForm({ ...form, aboutHeadline: e.target.value })} className={adminInputClass} />
        </div>
        <div>
          <label className={adminLabelClass}>About story</label>
          <textarea maxLength={4000} rows={3} value={form.aboutStory || ''} onChange={(e) => setForm({ ...form, aboutStory: e.target.value })} className={adminInputClass} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={adminLabelClass}>Final CTA headline</label>
            <input maxLength={200} value={form.finalCtaHeadline || ''} onChange={(e) => setForm({ ...form, finalCtaHeadline: e.target.value })} className={adminInputClass} />
          </div>
          <div>
            <label className={adminLabelClass}>Final CTA subheadline</label>
            <input maxLength={400} value={form.finalCtaSubheadline || ''} onChange={(e) => setForm({ ...form, finalCtaSubheadline: e.target.value })} className={adminInputClass} />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2F3038] bg-[#0E1020] p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-[#EDEEF5]">Contact, WhatsApp &amp; Social</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={adminLabelClass}>Contact email *</label>
            <input required maxLength={180} type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} className={adminInputClass} />
          </div>
          <div>
            <label className={adminLabelClass}>Contact phone</label>
            <input maxLength={60} value={form.contactPhone || ''} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} className={adminInputClass} />
          </div>
          <div>
            <label className={adminLabelClass}>WhatsApp number (with country code, e.g. 918426975309)</label>
            <input required maxLength={30} value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className={adminInputClass} />
          </div>
          <div>
            <label className={adminLabelClass}>WhatsApp prefilled message</label>
            <input maxLength={300} value={form.whatsappPrefill || ''} onChange={(e) => setForm({ ...form, whatsappPrefill: e.target.value })} className={adminInputClass} />
          </div>
          <div className="sm:col-span-2">
            <label className={adminLabelClass}>Office address (optional)</label>
            <input maxLength={240} placeholder="Leave blank to keep hidden" value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} className={adminInputClass} />
          </div>
          <div className="sm:col-span-2">
            <label className={adminLabelClass}>Footer tagline</label>
            <input maxLength={240} value={form.footerTagline || ''} onChange={(e) => setForm({ ...form, footerTagline: e.target.value })} className={adminInputClass} />
          </div>
          {(['linkedin', 'instagram', 'twitter', 'github', 'youtube'] as const).map((net) => (
            <div key={net}>
              <label className={adminLabelClass}>{net.charAt(0).toUpperCase() + net.slice(1)} URL</label>
              <input
                maxLength={300}
                value={form.socialLinks?.[net] || ''}
                onChange={(e) => setForm({ ...form, socialLinks: { ...(form.socialLinks || {}), [net]: e.target.value } })}
                className={adminInputClass}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#2F3038] bg-[#0E1020] p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-[#EDEEF5]">Default SEO Metadata</h3>
        <div>
          <label className={adminLabelClass}>Default meta title *</label>
          <input required maxLength={160} value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className={adminInputClass} />
        </div>
        <div>
          <label className={adminLabelClass}>Default meta description *</label>
          <textarea required maxLength={320} rows={2} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className={adminInputClass} />
        </div>
        <ImageUploadField label="Default Open Graph image" value={form.ogImage || ''} onChange={(v) => setForm({ ...form, ogImage: v })} folder="seo" />
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="px-7 py-3 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm font-semibold hover:bg-[#95DA03] disabled:opacity-50 cursor-pointer">
          {saving ? 'Saving settings...' : 'Save all settings'}
        </button>
      </div>
    </form>
  );
}
