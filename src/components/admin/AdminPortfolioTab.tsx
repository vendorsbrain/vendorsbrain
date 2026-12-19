import React, { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Pencil, Plus } from 'lucide-react';
import { db, OperationType } from '../../firebase';
import type { PortfolioCategory, PortfolioItem } from '../../types';
import { sanitizeText, slugify } from '../../utils/sanitize';
import { adminInputClass, adminLabelClass, AdminModal, ConfirmDeleteButton, ImageUploadField, isSafeAdminUrl, runFirestoreOp } from './AdminShared';

const CATEGORIES: PortfolioCategory[] = [
  'AI Automation',
  'LLM Chatbots',
  'API Integration',
  'Web & App',
  'Digital Marketing',
  'SEO',
];

interface FormState {
  title: string;
  slug: string;
  client: string;
  industry: string;
  category: PortfolioCategory;
  mediaType: 'image' | 'video';
  coverImage: string;
  videoUrl: string;
  videoDuration: string;
  summary: string;
  challenge: string;
  solution: string;
  outcome: string;
  timeline: string;
  primaryMetric: string;
  metricsText: string;
  tagsText: string;
  order: number;
  featured: boolean;
  published: boolean;
}

const emptyForm = (count: number): FormState => ({
  title: '',
  slug: '',
  client: '',
  industry: '',
  category: 'AI Automation',
  mediaType: 'image',
  coverImage: '',
  videoUrl: '',
  videoDuration: '',
  summary: '',
  challenge: '',
  solution: '',
  outcome: '',
  timeline: '4 weeks',
  primaryMetric: '',
  metricsText: '-45% | Manual effort\n3.2x | ROI',
  tagsText: '',
  order: count + 1,
  featured: false,
  published: true,
});

export function AdminPortfolioTab({
  items,
  onReload,
  onNotify,
}: {
  items: PortfolioItem[];
  onReload: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm(items.length));
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm(items.length));
    setOpen(true);
  };

  const openEdit = (item: PortfolioItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      slug: item.slug,
      client: item.client,
      industry: item.industry || '',
      category: item.category,
      mediaType: item.mediaType,
      coverImage: item.coverImage,
      videoUrl: item.videoUrl || '',
      videoDuration: item.videoDuration || '',
      summary: item.summary,
      challenge: item.challenge || '',
      solution: item.solution || '',
      outcome: item.outcome || '',
      timeline: item.timeline || '',
      primaryMetric: item.primaryMetric,
      metricsText: (item.metrics || []).map((m) => `${m.value} | ${m.label}`).join('\n'),
      tagsText: (item.tags || []).join(', '),
      order: item.order ?? 1,
      featured: Boolean(item.featured),
      published: Boolean(item.published),
    });
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = sanitizeText(form.title, 160);
    const slug = slugify(form.slug || title);
    if (title.length < 2 || slug.length < 2) {
      onNotify('Title and valid slug are required.', true);
      return;
    }
    if (items.some((item) => item.slug === slug && item.id !== editingId)) {
      onNotify(`A portfolio item with slug "${slug}" already exists.`, true);
      return;
    }
    const coverImage = sanitizeText(form.coverImage, 1000);
    const videoUrl = sanitizeText(form.videoUrl, 1000);
    if (!isSafeAdminUrl(coverImage) || !isSafeAdminUrl(videoUrl)) {
      onNotify('Media URLs must start with https://, http://, or /.', true);
      return;
    }

    const metrics = form.metricsText
      .split('\n')
      .map((line) => {
        const [val, lbl] = line.split('|').map((p) => sanitizeText(p || '', 80));
        return val && lbl ? { value: val, label: lbl } : null;
      })
      .filter((x): x is { value: string; label: string } => Boolean(x))
      .slice(0, 6);

    const tags = form.tagsText
      .split(',')
      .map((t) => sanitizeText(t, 60))
      .filter(Boolean)
      .slice(0, 8);

    const payload = {
      slug,
      title,
      client: sanitizeText(form.client, 120),
      industry: sanitizeText(form.industry, 80),
      category: form.category,
      mediaType: form.mediaType,
      coverImage,
      videoUrl,
      videoDuration: sanitizeText(form.videoDuration, 20),
      summary: sanitizeText(form.summary, 600),
      challenge: sanitizeText(form.challenge, 4000),
      solution: sanitizeText(form.solution, 4000),
      outcome: sanitizeText(form.outcome, 4000),
      timeline: sanitizeText(form.timeline, 80),
      primaryMetric: sanitizeText(form.primaryMetric, 120),
      metrics,
      gallery: coverImage ? [coverImage] : [],
      tags,
      featured: form.featured,
      published: form.published,
      order: Math.max(0, Math.min(9999, Number(form.order) || 0)),
      updatedAt: serverTimestamp(),
    };

    setSaving(true);
    await runFirestoreOp(
      editingId ? OperationType.UPDATE : OperationType.CREATE,
      editingId ? `portfolio/${editingId}` : 'portfolio',
      onNotify,
      async () => {
        if (editingId) {
          await updateDoc(doc(db, 'portfolio', editingId), payload);
          onNotify('Portfolio item updated.');
        } else {
          await addDoc(collection(db, 'portfolio'), { ...payload, createdAt: serverTimestamp() });
          onNotify('Portfolio item created.');
        }
        setOpen(false);
        await onReload();
      },
    );
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    await runFirestoreOp(OperationType.DELETE, `portfolio/${id}`, onNotify, async () => {
      await deleteDoc(doc(db, 'portfolio', id));
      await onReload();
      onNotify('Portfolio item deleted.');
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B6FF3B] text-[#121F00] text-xs font-semibold hover:bg-[#95DA03] cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Add project</span>
        </button>
      </div>

      <div className="rounded-2xl border border-[#2F3038] bg-[#0E1020] overflow-x-auto">
        {items.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#ABAAB5]">No portfolio items in Firestore yet.</div>
        ) : (
          <table className="w-full text-left text-sm min-w-[680px]">
            <thead className="border-b border-[#2F3038] text-xs font-mono text-[#ABAAB5]">
              <tr>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Media</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2F3038]/70">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-[#161932]/60">
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#EDEEF5]">{item.title}</p>
                    <p className="text-xs text-[#ABAAB5]">{item.client} · {item.primaryMetric}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#ABAAB5]">{item.category}</td>
                  <td className="py-3 px-4 text-xs font-mono text-[#22D3EE]">{item.mediaType}</td>
                  <td className={`py-3 px-4 text-xs font-mono ${item.published ? 'text-[#B6FF3B]' : 'text-[#ABAAB5]'}`}>
                    {item.published ? 'Published' : 'Draft'}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button type="button" onClick={() => openEdit(item)} aria-label={`Edit ${item.title}`} className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#2F3038] text-[#ABAAB5] hover:text-[#EDEEF5] mr-1.5 cursor-pointer">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <ConfirmDeleteButton label={`Delete ${item.title}`} onConfirm={() => handleDelete(item.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {open && (
        <AdminModal title={editingId ? 'Edit portfolio item' : 'New portfolio item'} onClose={() => setOpen(false)}>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={adminLabelClass}>Title *</label>
                <input required maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: editingId ? form.slug : slugify(e.target.value) })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Slug *</label>
                <input required maxLength={120} value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Client *</label>
                <input required maxLength={120} value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Primary metric *</label>
                <input required maxLength={120} value={form.primaryMetric} onChange={(e) => setForm({ ...form, primaryMetric: e.target.value })} placeholder="-68% manual triage in 90 days" className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as PortfolioCategory })} className={adminInputClass}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={adminLabelClass}>Media type</label>
                <select value={form.mediaType} onChange={(e) => setForm({ ...form, mediaType: e.target.value as 'image' | 'video' })} className={adminInputClass}>
                  <option value="image">Image / Case Study</option>
                  <option value="video">Video Showcase</option>
                </select>
              </div>
            </div>

            <ImageUploadField label="Cover image / video poster" value={form.coverImage} onChange={(v) => setForm({ ...form, coverImage: v })} folder="portfolio" />

            {form.mediaType === 'video' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className={adminLabelClass}>Video URL (YouTube, Vimeo, or MP4)</label>
                  <input maxLength={1000} value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." className={adminInputClass} />
                </div>
                <div>
                  <label className={adminLabelClass}>Duration</label>
                  <input maxLength={20} value={form.videoDuration} onChange={(e) => setForm({ ...form, videoDuration: e.target.value })} placeholder="01:45" className={adminInputClass} />
                </div>
              </div>
            )}

            <div>
              <label className={adminLabelClass}>Summary *</label>
              <textarea required maxLength={600} rows={2} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className={adminInputClass} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={adminLabelClass}>Challenge</label>
                <textarea maxLength={4000} rows={3} value={form.challenge} onChange={(e) => setForm({ ...form, challenge: e.target.value })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Solution</label>
                <textarea maxLength={4000} rows={3} value={form.solution} onChange={(e) => setForm({ ...form, solution: e.target.value })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Outcome</label>
                <textarea maxLength={4000} rows={3} value={form.outcome} onChange={(e) => setForm({ ...form, outcome: e.target.value })} className={adminInputClass} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={adminLabelClass}>Metrics (one per line: Value | Label)</label>
                <textarea rows={3} value={form.metricsText} onChange={(e) => setForm({ ...form, metricsText: e.target.value })} className={adminInputClass} />
              </div>
              <div className="space-y-3">
                <div>
                  <label className={adminLabelClass}>Timeline</label>
                  <input value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} className={adminInputClass} />
                </div>
                <div>
                  <label className={adminLabelClass}>Tags (comma separated)</label>
                  <input value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} className={adminInputClass} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 items-center">
              <div>
                <label className={adminLabelClass}>Order</label>
                <input type="number" min={0} value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className={adminInputClass} />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-[#EDEEF5] mt-5 cursor-pointer">
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                <span>Featured</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-[#EDEEF5] mt-5 cursor-pointer">
                <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
                <span>Published</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#2F3038]">
              <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border border-[#2F3038] text-xs text-[#ABAAB5] cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="px-6 py-2 rounded-xl bg-[#B6FF3B] text-[#121F00] text-xs font-semibold cursor-pointer disabled:opacity-50">
                {saving ? 'Saving...' : 'Save project'}
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
