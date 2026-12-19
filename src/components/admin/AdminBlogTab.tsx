import React, { useState } from 'react';
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Pencil, Plus } from 'lucide-react';
import { db, OperationType } from '../../firebase';
import type { BlogPost } from '../../types';
import { sanitizeRichHtml, sanitizeText, slugify } from '../../utils/sanitize';
import { RichTextEditor } from '../RichTextEditor';
import { adminInputClass, adminLabelClass, AdminModal, ConfirmDeleteButton, ImageUploadField, isSafeAdminUrl, runFirestoreOp } from './AdminShared';

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage: string;
  authorName: string;
  authorRole: string;
  readTime: string;
  publishedDate: string;
  seoTitle: string;
  seoDescription: string;
  published: boolean;
}

const emptyForm = (): FormState => ({
  title: '',
  slug: '',
  excerpt: '',
  content: '<p>Start writing your article here...</p>',
  category: 'AI Engineering',
  coverImage: '',
  authorName: 'Arjun Mehta',
  authorRole: 'Principal AI Architect',
  readTime: '5 min read',
  publishedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  seoTitle: '',
  seoDescription: '',
  published: true,
});

export function AdminBlogTab({
  items,
  onReload,
  onNotify,
}: {
  items: BlogPost[];
  onReload: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [saving, setSaving] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setForm(emptyForm());
    setOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditingId(post.id);
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      category: post.category,
      coverImage: post.coverImage || '',
      authorName: post.authorName,
      authorRole: post.authorRole || '',
      readTime: post.readTime,
      publishedDate: post.publishedDate || '',
      seoTitle: post.seoTitle || '',
      seoDescription: post.seoDescription || '',
      published: Boolean(post.published),
    });
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = sanitizeText(form.title, 180);
    const slug = slugify(form.slug || title);
    if (title.length < 3 || slug.length < 2) {
      onNotify('Title (3+ chars) and valid slug are required.', true);
      return;
    }
    if (items.some((post) => post.slug === slug && post.id !== editingId)) {
      onNotify(`An article with slug "${slug}" already exists.`, true);
      return;
    }
    const coverImage = sanitizeText(form.coverImage, 1000);
    if (!isSafeAdminUrl(coverImage)) {
      onNotify('Cover image URL must start with https://, http://, or /.', true);
      return;
    }

    const payload = {
      slug,
      title,
      excerpt: sanitizeText(form.excerpt, 500),
      content: sanitizeRichHtml(form.content).slice(0, 60000),
      category: sanitizeText(form.category, 60) || 'Insights',
      coverImage,
      authorName: sanitizeText(form.authorName, 100) || 'VendorsBrain Team',
      authorRole: sanitizeText(form.authorRole, 100),
      readTime: sanitizeText(form.readTime, 40) || '4 min read',
      publishedDate: sanitizeText(form.publishedDate, 40),
      seoTitle: sanitizeText(form.seoTitle, 160),
      seoDescription: sanitizeText(form.seoDescription, 320),
      published: form.published,
      updatedAt: serverTimestamp(),
    };

    setSaving(true);
    await runFirestoreOp(
      editingId ? OperationType.UPDATE : OperationType.CREATE,
      editingId ? `posts/${editingId}` : 'posts',
      onNotify,
      async () => {
        if (editingId) {
          await updateDoc(doc(db, 'posts', editingId), payload);
          onNotify('Article updated.');
        } else {
          await addDoc(collection(db, 'posts'), { ...payload, createdAt: serverTimestamp() });
          onNotify('Article published.');
        }
        setOpen(false);
        await onReload();
      },
    );
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    await runFirestoreOp(OperationType.DELETE, `posts/${id}`, onNotify, async () => {
      await deleteDoc(doc(db, 'posts', id));
      await onReload();
      onNotify('Article deleted.');
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button type="button" onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B6FF3B] text-[#121F00] text-xs font-semibold hover:bg-[#95DA03] cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>New article</span>
        </button>
      </div>

      <div className="rounded-2xl border border-[#2F3038] bg-[#0E1020] overflow-x-auto">
        {items.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#ABAAB5]">No blog posts in Firestore yet.</div>
        ) : (
          <table className="w-full text-left text-sm min-w-[660px]">
            <thead className="border-b border-[#2F3038] text-xs font-mono text-[#ABAAB5]">
              <tr>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Author</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2F3038]/70">
              {items.map((post) => (
                <tr key={post.id} className="hover:bg-[#161932]/60">
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#EDEEF5]">{post.title}</p>
                    <p className="text-xs font-mono text-[#ABAAB5]">/blog/{post.slug}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#ABAAB5]">{post.category}</td>
                  <td className="py-3 px-4 text-xs text-[#ABAAB5]">{post.authorName}</td>
                  <td className={`py-3 px-4 text-xs font-mono ${post.published ? 'text-[#B6FF3B]' : 'text-[#ABAAB5]'}`}>
                    {post.published ? 'Published' : 'Draft'}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button type="button" onClick={() => openEdit(post)} aria-label={`Edit ${post.title}`} className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-[#2F3038] text-[#ABAAB5] hover:text-[#EDEEF5] mr-1.5 cursor-pointer">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <ConfirmDeleteButton label={`Delete ${post.title}`} onConfirm={() => handleDelete(post.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {open && (
        <AdminModal title={editingId ? 'Edit article' : 'New article'} onClose={() => setOpen(false)}>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={adminLabelClass}>Title *</label>
                <input required maxLength={180} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, slug: editingId ? form.slug : slugify(e.target.value) })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Slug *</label>
                <input required maxLength={140} value={form.slug} onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Category</label>
                <input maxLength={60} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Read time</label>
                <input maxLength={40} value={form.readTime} onChange={(e) => setForm({ ...form, readTime: e.target.value })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Author name</label>
                <input maxLength={100} value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>Published date label</label>
                <input maxLength={40} value={form.publishedDate} onChange={(e) => setForm({ ...form, publishedDate: e.target.value })} className={adminInputClass} />
              </div>
            </div>

            <ImageUploadField label="Cover image" value={form.coverImage} onChange={(v) => setForm({ ...form, coverImage: v })} folder="blog" />

            <div>
              <label className={adminLabelClass}>Excerpt *</label>
              <textarea required maxLength={500} rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className={adminInputClass} />
            </div>

            <div>
              <label className={adminLabelClass}>Article body (Rich Text Editor)</label>
              <RichTextEditor value={form.content} onChange={(html) => setForm({ ...form, content: html })} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={adminLabelClass}>SEO Title</label>
                <input maxLength={160} value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className={adminInputClass} />
              </div>
              <div>
                <label className={adminLabelClass}>SEO Description</label>
                <input maxLength={320} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className={adminInputClass} />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-[#EDEEF5] cursor-pointer">
              <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
              <span>Published</span>
            </label>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#2F3038]">
              <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border border-[#2F3038] text-xs text-[#ABAAB5] cursor-pointer">Cancel</button>
              <button type="submit" disabled={saving} className="px-6 py-2 rounded-xl bg-[#B6FF3B] text-[#121F00] text-xs font-semibold cursor-pointer disabled:opacity-50">
                {saving ? 'Saving...' : 'Save article'}
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
