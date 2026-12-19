import { useMemo, useState } from 'react';
import { deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Download, Eye, Search } from 'lucide-react';
import { db, OperationType } from '../../firebase';
import type { LeadItem, LeadStatus } from '../../types';
import { escapeCsvCell, formatFirestoreDate } from '../../utils/sanitize';
import { adminInputClass, AdminModal, ConfirmDeleteButton, runFirestoreOp } from './AdminShared';

const STATUS_OPTIONS: LeadStatus[] = ['New', 'Contacted', 'Closed'];

export function AdminLeadsTab({
  leads,
  onReload,
  onNotify,
}: {
  leads: LeadItem[];
  onReload: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | LeadStatus>('All');
  const [selected, setSelected] = useState<LeadItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'All' && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        (l.company || '').toLowerCase().includes(q) ||
        l.service.toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter]);

  const updateStatus = async (lead: LeadItem, nextStatus: LeadStatus) => {
    setBusyId(lead.id);
    await runFirestoreOp(OperationType.UPDATE, `leads/${lead.id}`, onNotify, async () => {
      await updateDoc(doc(db, 'leads', lead.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      await onReload();
      onNotify(`Lead status updated to ${nextStatus}.`);
    });
    setBusyId(null);
  };

  const removeLead = async (lead: LeadItem) => {
    setBusyId(lead.id);
    await runFirestoreOp(OperationType.DELETE, `leads/${lead.id}`, onNotify, async () => {
      await deleteDoc(doc(db, 'leads', lead.id));
      if (selected?.id === lead.id) setSelected(null);
      await onReload();
      onNotify('Lead deleted.');
    });
    setBusyId(null);
  };

  const exportCsv = () => {
    const headers = ['Date', 'Name', 'Email', 'Phone', 'Company', 'Service', 'Budget', 'Preferred Slot', 'Status', 'Message'];
    const rows = filtered.map((l) =>
      [
        formatFirestoreDate(l.createdAt),
        l.name,
        l.email,
        l.phone || '',
        l.company || '',
        l.service,
        l.budget || '',
        l.preferredSlot || '',
        l.status,
        l.message,
      ]
        .map(escapeCsvCell)
        .join(','),
    );
    const csv = `\uFEFF${[headers.join(','), ...rows].join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vendorsbrain-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusTextClass = (s: LeadStatus) =>
    s === 'New' ? 'text-[#B6FF3B]' : s === 'Contacted' ? 'text-[#22D3EE]' : 'text-[#ABAAB5]';

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['All', ...STATUS_OPTIONS] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`min-h-[44px] md:min-h-0 px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                statusFilter === tab
                  ? 'bg-[#5B3DF5] text-white'
                  : 'bg-[#0E1020] border border-[#2F3038] text-[#ABAAB5] hover:text-[#EDEEF5]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#ABAAB5] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leads..."
              className={`${adminInputClass} pl-9 sm:w-64`}
            />
          </div>
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#B6FF3B] text-[#121F00] text-xs font-semibold hover:bg-[#95DA03] disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2F3038] bg-[#0E1020] overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#ABAAB5]">
            No leads found. Submissions from the Contact page will appear here immediately.
          </div>
        ) : (
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead className="border-b border-[#2F3038] text-xs font-mono text-[#ABAAB5]">
              <tr>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Service</th>
                <th className="py-3.5 px-4">Budget</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2F3038]/70">
              {filtered.map((lead) => (
                <tr key={lead.id} className="hover:bg-[#161932]/60 transition-colors">
                  <td className="py-3 px-4 text-xs text-[#ABAAB5] tabular-nums whitespace-nowrap">
                    {formatFirestoreDate(lead.createdAt)}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-[#EDEEF5]">{lead.name}</p>
                    <p className="text-xs text-[#ABAAB5]">
                      {lead.email}
                      {lead.company ? ` · ${lead.company}` : ''}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#EDEEF5]">{lead.service}</td>
                  <td className="py-3 px-4 text-xs text-[#ABAAB5] tabular-nums whitespace-nowrap">
                    {lead.budget || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Status for ${lead.name}`}
                      value={lead.status}
                      disabled={busyId === lead.id}
                      onChange={(e) => updateStatus(lead, e.target.value as LeadStatus)}
                      className={`px-2.5 py-1.5 rounded-lg bg-[#07080F] border border-[#2F3038] text-xs font-mono ${statusTextClass(lead.status)} cursor-pointer`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="text-[#EDEEF5]">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelected(lead)}
                      aria-label={`View ${lead.name}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#2F3038] text-[#ABAAB5] hover:text-[#EDEEF5] mr-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <ConfirmDeleteButton
                      label={`Delete ${lead.name}`}
                      disabled={busyId === lead.id}
                      onConfirm={() => removeLead(lead)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <AdminModal title={`Inquiry from ${selected.name}`} onClose={() => setSelected(null)}>
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#2F3038]">
              <div>
                <p className="font-mono text-xs text-[#ABAAB5]">Email</p>
                <p className="text-[#EDEEF5] mt-0.5">{selected.email}</p>
              </div>
              <div>
                <p className="font-mono text-xs text-[#ABAAB5]">Phone / WhatsApp</p>
                <p className="text-[#EDEEF5] mt-0.5">{selected.phone || '—'}</p>
              </div>
              <div>
                <p className="font-mono text-xs text-[#ABAAB5]">Company</p>
                <p className="text-[#EDEEF5] mt-0.5">{selected.company || '—'}</p>
              </div>
              <div>
                <p className="font-mono text-xs text-[#ABAAB5]">Preferred slot</p>
                <p className="text-[#EDEEF5] mt-0.5">{selected.preferredSlot || '—'}</p>
              </div>
              <div>
                <p className="font-mono text-xs text-[#ABAAB5]">Service</p>
                <p className="text-[#EDEEF5] mt-0.5">{selected.service}</p>
              </div>
              <div>
                <p className="font-mono text-xs text-[#ABAAB5]">Budget</p>
                <p className="text-[#EDEEF5] mt-0.5">{selected.budget || '—'}</p>
              </div>
            </div>
            <div>
              <p className="font-mono text-xs text-[#ABAAB5] mb-1.5">Project details</p>
              <p className="text-[#EDEEF5] leading-relaxed whitespace-pre-wrap">{selected.message}</p>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
