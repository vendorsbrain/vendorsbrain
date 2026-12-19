import React, { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Pencil, Plus } from 'lucide-react';
import { db, OperationType } from '../../firebase';
import type { FaqItem, TestimonialItem } from '../../types';
import { sanitizeText } from '../../utils/sanitize';
import { adminInputClass, adminLabelClass, AdminModal, ConfirmDeleteButton, runFirestoreOp } from './AdminShared';

export function AdminTestimonialsTab({
  items,
  onReload,
  onNotify,
}: {
  items: TestimonialItem[];
  onReload: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ author: '', role: '', company: '', quote: '', outcomeMetric: '', order: 1, published: true });

  const openNew = () => {
    setEditingId(null);
    setForm({ author: '', role: '', company: '', quote: '', outcomeMetric: '', order: items.length + 1, published: true });
    setOpen(true);
  };

  const openEdit = (t: TestimonialItem) => {
    setEditingId(t.id);
    setForm({
      author: t.author,
      role: t.role,
      company: t.company,
      quote: t.quote,
      outcomeMetric: t.outcomeMetric || '',
      order: t.order ?? 1,
      published: Boolean(t.published),
    });
    setOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      author: sanitizeText(form.author, 100),
      role: sanitizeText(form.role, 100),
      company: sanitizeText(form.company, 100),
      quote: sanitizeText(form.quote, 1200),
      outcomeMetric: sanitizeText(form.outcomeMetric, 140),
      order: Math.max(0, Math.min(9999, Number(form.order) || 0)),
      published: form.published,
      updatedAt: serverTimestamp(),
    };
    setSaving(true);
    await runFirestoreOp(
      editingId ? OperationType.UPDATE : OperationType.CREATE,
      editingId ? `testimonials/${editingId}` : 'testimonials',
      onNotify,
      async () => {
        if (editingId) {
          await updateDoc(doc(db, 'testimonials', editingId), payload);
          onNotify('Testimonial updated.');
        } else {
          await addDoc(collection(db, 'testimonials'), { ...payload, createdAt: serverTimestamp() });
          onNotify('Testimonial created.');
        }
        setOpen(false);
        await onReload();
      },
    );
    setSaving(false);
  };

  const remove = async (id: string) => {
    await runFirestoreOp(OperationType.DELETE, `testimonials/${id}`, onNotify, async () => {
      await deleteDoc(doc(db, 'testimonials', id));
      await onReload();
      onNotify('Testimonial deleted.');
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B6FF3B] text-[#121F00] text-xs font-semibold cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Add testimonial</span>
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.length === 0 ? (
          <div className="md:col-span-2 rounded-2xl border border-[#2F3038] bg-[#0E1020] p-10 text-center text-sm text-[#ABAAB5]">
            No testimonials in Firestore yet.
          </div>
        ) : (
          items.map((t) => (
            <div key={t.id} className="rounded-2xl border border-[#2F3038] bg-[#0E1020] p-5 flex flex-col justify-between gap-4">
              <p className="text-sm text-[#EDEEF5] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#2F3038]">
                <div>
                  <p className="text-sm font-medium text-[#EDEEF5]">{t.author}</p>
                  <p className="text-xs text-[#ABAAB5]">{t.role} · {t.company}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => openEdit(t)} aria-label={`Edit testimonial from ${t.author}`} className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#2F3038] text-[#ABAAB5] hover:text-[#EDEEF5] cursor-pointer"><Pencil className="w-3.5 h-3.5" /></button>
                  <ConfirmDeleteButton label={`Delete testimonial from ${t.author}`} onConfirm={() => remove(t.id)} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      {open && (
        <AdminModal title={editingId ? 'Edit testimonial' : 'New testimonial'} onClose={() => setOpen(false)}>
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div><label className={adminLabelClass}>Author *</label><input required maxLength={100} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className={adminInputClass} /></div>
              <div><label className={adminLabelClass}>Role *</label><input required maxLength={100} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={adminInputClass} /></div>
              <div><label className={adminLabelClass}>Company *</label><input required maxLength={100} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className={adminInputClass} /></div>
            </div>
            <div><label className={adminLabelClass}>Quote *</label><textarea required minLength={10} maxLength={1200} rows={4} value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} className={adminInputClass} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div><label className={adminLabelClass}>Outcome metric</label><input maxLength={140} value={form.outcomeMetric} onChange={(e) => setForm({ ...form, outcomeMetric: e.target.value })} className={adminInputClass} /></div>
              <div><label className={adminLabelClass}>Order</label><input type="number" min={0} value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className={adminInputClass} /></div>
              <label className="inline-flex items-center gap-2 text-sm text-[#EDEEF5] mt-5 cursor-pointer"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /><span>Published</span></label>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-[#2F3038]">
              <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border border-[#2F3038] text-xs text-[#ABAAB5] cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="px-6 py-2 rounded-xl bg-[#B6FF3B] text-[#121F00] text-xs font-semibold cursor-pointer">{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}

export function AdminFaqsTab({
  items,
  onReload,
  onNotify,
}: {
  items: FaqItem[];
  onReload: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ question: '', answer: '', category: 'General', order: 1, published: true });

  const openNew = () => {
    setEditingId(null);
    setForm({ question: '', answer: '', category: 'General', order: items.length + 1, published: true });
    setOpen(true);
  };

  const openEdit = (f: FaqItem) => {
    setEditingId(f.id);
    setForm({ question: f.question, answer: f.answer, category: f.category, order: f.order ?? 1, published: Boolean(f.published) });
    setOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      question: sanitizeText(form.question, 300),
      answer: sanitizeText(form.answer, 2000),
      category: sanitizeText(form.category, 60) || 'General',
      order: Math.max(0, Math.min(9999, Number(form.order) || 0)),
      published: form.published,
      updatedAt: serverTimestamp(),
    };
    setSaving(true);
    await runFirestoreOp(
      editingId ? OperationType.UPDATE : OperationType.CREATE,
      editingId ? `faqs/${editingId}` : 'faqs',
      onNotify,
      async () => {
        if (editingId) {
          await updateDoc(doc(db, 'faqs', editingId), payload);
          onNotify('FAQ updated.');
        } else {
          await addDoc(collection(db, 'faqs'), { ...payload, createdAt: serverTimestamp() });
          onNotify('FAQ created.');
        }
        setOpen(false);
        await onReload();
      },
    );
    setSaving(false);
  };

  const remove = async (id: string) => {
    await runFirestoreOp(OperationType.DELETE, `faqs/${id}`, onNotify, async () => {
      await deleteDoc(doc(db, 'faqs', id));
      await onReload();
      onNotify('FAQ deleted.');
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B6FF3B] text-[#121F00] text-xs font-semibold cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Add FAQ</span>
        </button>
      </div>
      <div className="rounded-2xl border border-[#2F3038] bg-[#0E1020] divide-y divide-[#2F3038]">
        {items.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#ABAAB5]">No FAQs in Firestore yet.</div>
        ) : (
          items.map((f) => (
            <div key={f.id} className="p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#22D3EE]">{f.category} · {f.published ? 'Published' : 'Draft'}</p>
                <p className="font-medium text-[#EDEEF5] mt-1">{f.question}</p>
                <p className="text-xs text-[#ABAAB5] mt-1 leading-relaxed">{f.answer}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button type="button" onClick={() => openEdit(f)} aria-label={`Edit FAQ: ${f.question}`} className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#2F3038] text-[#ABAAB5] hover:text-[#EDEEF5] cursor-pointer"><Pencil className="w-3.5 h-3.5" /></button>
                <ConfirmDeleteButton label={`Delete FAQ: ${f.question}`} onConfirm={() => remove(f.id)} />
              </div>
            </div>
          ))
        )}
      </div>
      {open && (
        <AdminModal title={editingId ? 'Edit FAQ' : 'New FAQ'} onClose={() => setOpen(false)}>
          <form onSubmit={save} className="space-y-4">
            <div><label className={adminLabelClass}>Question *</label><input required minLength={5} maxLength={300} value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} className={adminInputClass} /></div>
            <div><label className={adminLabelClass}>Answer *</label><textarea required minLength={5} maxLength={2000} rows={4} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} className={adminInputClass} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div><label className={adminLabelClass}>Category</label><input maxLength={60} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={adminInputClass} /></div>
              <div><label className={adminLabelClass}>Order</label><input type="number" min={0} value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} className={adminInputClass} /></div>
              <label className="inline-flex items-center gap-2 text-sm text-[#EDEEF5] mt-5 cursor-pointer"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /><span>Published</span></label>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-[#2F3038]">
              <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border border-[#2F3038] text-xs text-[#ABAAB5] cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="px-6 py-2 rounded-xl bg-[#B6FF3B] text-[#121F00] text-xs font-semibold cursor-pointer">{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
