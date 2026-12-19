'use client';

import { useEffect, useState } from 'react';
import { Download, Search, Eye, Save } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { APPLICATION_STATUSES } from '@/lib/constants';
import { formatDate } from '@/lib/utils';

export default function ApplicationsManagerPage() {
  const [apps, setApps] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  async function load() {
    const qs = new URLSearchParams();
    if (statusFilter !== 'all') qs.set('status', statusFilter);
    if (search.trim()) qs.set('q', search.trim());
    const res = await fetch(`/api/applications?${qs.toString()}`);
    const data = await res.json();
    setApps(data.applications || []);
  }

  useEffect(() => { load(); }, [statusFilter]);

  async function updateApp(e) {
    e.preventDefault();
    const res = await fetch(`/api/applications/${selected.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: selected.status, internal_remarks: selected.internal_remarks }),
    });
    if (res.ok) { setSelected(null); load(); }
  }

  const inputClass = 'rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Career Applications</h1>
          <p className="mt-1 text-sm text-slate-500">Review candidates, download resumes, update statuses, and add internal HR remarks.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input className={`${inputClass} pl-9`} placeholder="Search candidate / ref..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
          </div>
          <select className={inputClass} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            {APPLICATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Ref</th>
              <th className="px-5 py-3">Candidate</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">City / Qual.</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {apps.length ? apps.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{a.reference_number}</td>
                <td className="px-5 py-3.5">
                  <div className="font-semibold text-[#0B1224]">{a.full_name}</div>
                  <div className="text-xs text-slate-500">{a.email} • {a.mobile}</div>
                </td>
                <td className="px-5 py-3.5 text-slate-700">{a.role_applied}</td>
                <td className="px-5 py-3.5 text-xs text-slate-600">{a.city} • {a.qualification}</td>
                <td className="px-5 py-3.5"><Badge tone="blue">{a.status}</Badge></td>
                <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(a.created_at)}</td>
                <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                  <a href={`/api/applications/${a.id}/resume`} className="inline-flex rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100" title="Download Resume"><Download className="h-3.5 w-3.5" /></a>
                  <button onClick={() => setSelected({ ...a })} className="inline-flex rounded-lg border border-slate-200 p-1.5 text-[#0052FF] hover:bg-slate-100 cursor-pointer" title="View Details"><Eye className="h-3.5 w-3.5" /></button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-400">No applications found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.full_name || ''} subtitle={`${selected?.role_applied} • ${selected?.reference_number}`}>
        {selected && (
          <form onSubmit={updateApp} className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2 rounded-xl bg-slate-50 p-4 text-xs">
              <div><span className="text-slate-500">Email:</span> <strong>{selected.email}</strong></div>
              <div><span className="text-slate-500">Mobile:</span> <strong>{selected.mobile}</strong></div>
              <div><span className="text-slate-500">City:</span> {selected.city}</div>
              <div><span className="text-slate-500">Qualification:</span> {selected.qualification}</div>
              <div><span className="text-slate-500">College:</span> {selected.college_university || '—'}</div>
              <div><span className="text-slate-500">Experience:</span> {selected.relevant_experience || '—'}</div>
              <div className="sm:col-span-2"><span className="text-slate-500">Skills:</span> {selected.skills || '—'}</div>
            </div>
            {selected.cover_letter && (
              <div><div className="text-xs font-semibold text-slate-700 mb-1">Cover Letter</div><p className="rounded-xl border border-slate-200 p-3 text-xs text-slate-600">{selected.cover_letter}</p></div>
            )}
            <a href={`/api/applications/${selected.id}/resume`} className="inline-flex items-center gap-2 rounded-xl border border-[#0052FF] bg-[#0052FF]/5 px-4 py-2 text-xs font-semibold text-[#0052FF]">
              <Download className="h-4 w-4" /> Download Resume ({selected.resume_filename || 'file'})
            </a>
            <div>
              <label className="block text-xs font-semibold mb-1">Application Status</label>
              <select className={`${inputClass} w-full`} value={selected.status} onChange={(e) => setSelected((p) => ({ ...p, status: e.target.value }))}>
                {APPLICATION_STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Internal HR Remarks</label>
              <textarea rows={3} className={`${inputClass} w-full`} value={selected.internal_remarks || ''} onChange={(e) => setSelected((p) => ({ ...p, internal_remarks: e.target.value }))} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSelected(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold cursor-pointer">Close</button>
              <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-5 py-2 text-xs font-semibold text-white cursor-pointer"><Save className="h-3.5 w-3.5" /> Update Status</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
