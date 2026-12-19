import React, { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Pencil, Plus } from 'lucide-react';
import { db, OperationType } from '../../firebase';
import type { ServiceCategory, ServiceItem } from '../../types';
import { sanitizeText, slugify } from '../../utils/sanitize';
import { adminInputClass, adminLabelClass, AdminModal, ConfirmDeleteButton, runFirestoreOp } from './AdminShared';

const CATEGORIES: ServiceCategory[] = ['AI & Automation', 'Engineering', 'Growth & Marketing'];
const ICONS = ['Workflow', 'MessageSquareCode', 'Cable', 'Layers', 'TrendingUp', 'SearchCheck', 'Bot', 'Cpu', 'Code2', 'Globe'];

interface FormState {
  title: string;
  slug: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  category: ServiceCategory;
  icon: string;
  deliverablesText: string;
  techStackText: string;
  outcomesText: string;
  timeline: string;
  startingPrice: string;
  order: number;
  featured: boolean;
  published: boolean;
  seoTitle: string;
  seoDescription: string;
}

const emptyForm = (count: number): FormState => ({
  title: '',
  slug: '',
  tagline: '',
  shortDescription: '',
  fullDescription: '',
  category: 'AI & Automation',
  icon: 'Workflow',
  deliverablesText: '',
  techStackText: '',
  outcomesText: '',
  timeline: '3–6 weeks',
  startingPrice: 'From $5,000',
  order: count + 1,
  featured: true,
  published: true,
  seoTitle: '',
  seoDescription: '',
});

export function AdminServicesTab({
  items,
  onReload,
  onNotify,
}: {
  items: ServiceItem[];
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

  const openEdit = (item: ServiceItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      slug: item.slug,
      tagline: item.tagline || '',
      shortDescription: item.shortDescription,
      fullDescription: item.fullDescription,
      category: item.category,
      icon: item.icon || 'Workflow',
      deliverablesText: (item.deliverables || []).join('\n'),
      techStackText: (item.techStack || []).join(', '),
      outcomesText: (item.outcomes || []).join('\n'),
      timeline: item.timeline || '',
      startingPrice: item.startingPrice || '',
      order: item.order ?? 1,
      featured: Boolean(item.featured),
      published: Boolean(item.published),
      seoTitle: item.seoTitle || '',
      seoDescription: item.seoDescription || '',
    });
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = sanitizeText(form.title, 120);
    const slug = slugify(form.slug || title);
    if (title.length < 2 || slug.length < 2) {
      onNotify('Title and valid slug are required.', true);
      return;
    }
    if (items.some((item) => item.slug === slug && item.id !== editingId)) {
      onNotify(`A service with slug "${slug}" already exists.`, true);
      return;
    }

    const deliverables = form.deliverablesText
      .split('\n')
      .map((s) => sanitizeText(s, 220))
      .filter(Boolean)
      .slice(0, 12);
    const techStack = form.techStackText
      .split(',')
      .map((s) => sanitizeText(s, 80))
      .filter(Boolean)
      .slice(0, 12);
    const outcomes = form.outcomesText
      .split('\n')
      .map((s) => sanitizeText(s, 220))
      .filter(Boolean)
      .slice(0, 6);

    const payload = {
      slug,
      title,
      tagline: sanitizeText(form.tagline, 200),
      shortDescription: sanitizeText(form.shortDescription, 400),
      fullDescription: sanitizeText(form.fullDescription, 8000),
      category: form.category,
      icon: sanitizeText(form.icon, 40),
      deliverables,
      techStack,
      outcomes,
      timeline: sanitizeText(form.timeline, 80),
      startingPrice: sanitizeText(form.startingPrice, 80),
      order: Math.max(0, Math.min(9999, Number(form.order) || 0)),
      featured: form.featured,
      published: form.published,
      seoTitle: sanitizeText(form.seoTitle, 160),
      seoDescription: sanitizeText(form.seoDescription, 320),
      updatedAt: serverTimestamp(),
    };

    setSaving(true);
    await runFirestoreOp(
      editingId ? OperationType.UPDATE : OperationType.CREATE,
      editingId ? `services/${editingId}` : 'services',
      onNotify,
      async () => {
        if (editingId) {
          await updateDoc(doc(db, 'services', editingId), payload);
          onNotify('Service updated.');
        } else {
          await addDoc(collection(db, 'services'), { ...payload, createdAt: serverTimestamp() });
          onNotify('Service created.');
        }
        setOpen(false);
        await onReload();
      },
    );
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    await runFirestoreOp(OperationType.DELETE, `services/${id}`, onNotify, async () => {
      await deleteDoc(doc(db, 'services', id));
      await onReload();
      onNotify('Service deleted.');
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B6FF3B] text-[#121F00] text-xs font-semibold hover:bg-[#95DA03] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add service</span>
        </button>
      </div>

      <div className="rounded-2xl border border-[#2F3038] bg-[#0E1020] overflow-x-auto">
        {items.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#ABAAB5]">
            No services in Firestore yet. Click &ldquo;Seed Sample Content&rdquo; on the Dashboard or add one above.
          </div>
        ) : (
          <table className="w-full text-left text-sm min-w-[640px]">
            <thead className="border-b border-[#2F3038] text-xs font-mono text-[#ABAAB5]">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2F3038]/70">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-[#161932]/60">
                  <td className="py-3 px-4 font-mono text-xs text-[#ABAAB5] tabular-nums">{item.order}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#EDEEF5]">{item.title}</p>
                    <p className="text-xs font-mono text-[#ABAAB5]">/services/{item.slug}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#ABAAB5]">{item.category}</td>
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
        <AdminModal title={editingId ? 'Edit service' : 'New service'} onClose={() => setOpen(false)}>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={adminLabelClass}>Title *</label>
                <input
                  required
                  maxLength={120}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value, slug: editingId ? form.slug : slugify(e.target.value) })}
                  className={adminInputClass}
                />
              </div>
              <div>
                <label className={adminLabelClass}>Slug *</label>
                <input required maxLength={100} value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ServiceCategory })} className={adminInputClass}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={adminLabelClass}>Icon</label>
                <select value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} className={adminInputClass}>
                  {ICONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                </select>
              </div>
              <div>
                <label className={adminLabelClass}>Timeline</label>
                <input maxLength={80} value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Starting price</label>
                <input maxLength={80} value={form.startingPrice} onChange={(e) => setForm({ ...form, startingPrice: e.target.value })} className={adminInputClass} />
              </div>
            </div>
            <div>
              <label className={adminLabelClass}>Tagline</label>
              <input maxLength={200} value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className={adminInputClass} />
            </div>
            <div>
              <label className={adminLabelClass}>Short description *</label>
              <textarea required maxLength={400} rows={2} value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className={adminInputClass} />
            </div>
            <div>
              <label className={adminLabelClass}>Full description (separate paragraphs with blank line) *</label>
              <textarea required maxLength={8000} rows={4} value={form.fullDescription} onChange={(e) => setForm({ ...form, fullDescription: e.target.value })} className={adminInputClass} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={adminLabelClass}>Deliverables (one per line)</label>
                <textarea rows={4} value={form.deliverablesText} onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Target outcomes (one per line)</label>
                <textarea rows={4} value={form.outcomesText} onChange={(e) => setForm({ ...form, outcomesText: e.target.value })} className={adminInputClass} />
              </div>
            </div>
            <div>
              <label className={adminLabelClass}>Tech stack (comma separated)</label>
              <input value={form.techStackText} onChange={(e) => setForm({ ...form, techStackText: e.target.value })} className={adminInputClass} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div>
                <label className={adminLabelClass}>Display order</label>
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
              <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border border-[#2F3038] text-xs text-[#ABAAB5] cursor-pointer">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-6 py-2 rounded-xl bg-[#B6FF3B] text-[#121F00] text-xs font-semibold cursor-pointer disabled:opacity-50">
                {saving ? 'Saving...' : 'Save service'}
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
