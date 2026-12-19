'use client';

import { useEffect, useState } from 'react';
import { Download, Eye, Trash2, Save } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { ENQUIRY_CATEGORIES, ENQUIRY_STATUSES } from '@/lib/constants';
import { formatDate } from '@/lib/utils';

export default function EnquiriesManagerPage() {
  const [rows, setRows] = useState([]);
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState(null);

  async function load() {
    const qs = category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
    const res = await fetch(`/api/enquiries${qs}`);
    const data = await res.json();
    setRows(data.enquiries || []);
  }
  useEffect(() => { load(); }, [category]);

  async function save(e) {
    e.preventDefault();
    const res = await fetch(`/api/enquiries/${selected.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: selected.status, internal_notes: selected.internal_notes }),
    });
    if (res.ok) { setSelected(null); load(); }
  }

  async function remove(id) {
    if (!confirm('Delete this enquiry?')) return;
    await fetch(`/api/enquiries/${id}`, { method: 'DELETE' });
    load();
  }

  const inputClass = 'rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Enquiry Management</h1>
          <p className="mt-1 text-sm text-slate-500">Track university, business, student, and general enquiries with CSV export.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">All Categories</option>
            {ENQUIRY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <a href="/api/enquiries/export" className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-4 py-2 text-sm font-semibold text-white">
            <Download className="h-4 w-4" /> Export CSV
          </a>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Ref</th>
              <th className="px-5 py-3">Contact</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length ? rows.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{r.reference_number}</td>
                <td className="px-5 py-3.5">
                  <div className="font-semibold text-[#0B1224]">{r.full_name}</div>
                  <div className="text-xs text-slate-500">{r.email} • {r.phone}</div>
                </td>
                <td className="px-5 py-3.5"><Badge tone="blue">{r.category}</Badge></td>
                <td className="px-5 py-3.5"><Badge tone={r.status === 'Resolved' ? 'emerald' : 'amber'}>{r.status}</Badge></td>
                <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(r.created_at)}</td>
                <td className="px-5 py-3.5 text-right space-x-1.5">
                  <button onClick={() => setSelected({ ...r })} className="rounded-lg border border-slate-200 p-1.5 text-[#0052FF] cursor-pointer"><Eye className="h-3.5 w-3.5" /></button>
                  <button onClick={() => remove(r.id)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-400">No enquiries recorded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.full_name || ''} subtitle={`${selected?.category} • ${selected?.reference_number}`}>
        {selected && (
          <form onSubmit={save} className="space-y-4 text-sm">
            <div className="rounded-xl bg-slate-50 p-4 text-xs space-y-1">
              <div><strong>Email:</strong> {selected.email}</div>
              <div><strong>Phone:</strong> {selected.phone}</div>
              {selected.organization && <div><strong>Organization:</strong> {selected.organization}</div>}
              {selected.subject && <div><strong>Subject:</strong> {selected.subject}</div>}
            </div>
            <div><div className="text-xs font-semibold mb-1">Message</div><p className="rounded-xl border border-slate-200 p-3 text-xs text-slate-700 whitespace-pre-line">{selected.message}</p></div>
            <div><label className="block text-xs font-semibold mb-1">Status</label><select className={`${inputClass} w-full`} value={selected.status} onChange={(e) => setSelected((p) => ({ ...p, status: e.target.value }))}>{ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
            <div><label className="block text-xs font-semibold mb-1">Internal Notes</label><textarea rows={3} className={`${inputClass} w-full`} value={selected.internal_notes || ''} onChange={(e) => setSelected((p) => ({ ...p, internal_notes: e.target.value }))} /></div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSelected(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold cursor-pointer">Close</button>
              <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-5 py-2 text-xs font-semibold text-white cursor-pointer"><Save className="h-3.5 w-3.5" /> Save</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
