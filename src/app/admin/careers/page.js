'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Save } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';

const EMPTY = {
  listing_type: 'job', title: '', department: '', employment_type: 'Full-Time',
  location: 'Noida, Uttar Pradesh', work_mode: 'On-site', experience_required: '',
  stipend_or_ctc: '', description: '', responsibilities: '', required_skills: '',
  qualifications: '', openings_count: 1, deadline: '', status: 'active',
};

export default function CareersManagerPage() {
  const [jobs, setJobs] = useState([]);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const res = await fetch('/api/careers?all=1');
    const data = await res.json();
    setJobs(data.jobs || []);
  }
  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    const url = editing.id ? `/api/careers/${editing.id}` : '/api/careers';
    const res = await fetch(url, {
      method: editing.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    if (res.ok) { setOpen(false); load(); }
  }

  async function remove(id) {
    if (!confirm('Delete this listing permanently?')) return;
    await fetch(`/api/careers/${id}`, { method: 'DELETE' });
    load();
  }

  const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Jobs &amp; Internships</h1>
          <p className="mt-1 text-sm text-slate-500">Create, edit, activate, deactivate, or archive career listings.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setEditing({ ...EMPTY, listing_type: 'internship', employment_type: 'Internship' }); setOpen(true); }} className="inline-flex items-center gap-2 rounded-xl border border-[#6D28D9] bg-[#6D28D9]/8 px-4 py-2.5 text-sm font-semibold text-[#6D28D9] cursor-pointer">
            <Plus className="h-4 w-4" /> New Internship
          </button>
          <button onClick={() => { setEditing({ ...EMPTY, listing_type: 'job' }); setOpen(true); }} className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer">
            <Plus className="h-4 w-4" /> New Job Opening
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Department</th>
              <th className="px-5 py-3">Location / Mode</th>
              <th className="px-5 py-3">Deadline</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {jobs.length ? jobs.map((j) => (
              <tr key={j.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-semibold text-[#0B1224]">{j.title}</td>
                <td className="px-5 py-3.5"><Badge tone={j.listing_type === 'internship' ? 'violet' : 'blue'}>{j.listing_type}</Badge></td>
                <td className="px-5 py-3.5 text-slate-600">{j.department}</td>
                <td className="px-5 py-3.5 text-slate-600">{j.location} ({j.work_mode})</td>
                <td className="px-5 py-3.5 text-slate-500">{formatDate(j.deadline)}</td>
                <td className="px-5 py-3.5"><Badge tone={j.status === 'active' ? 'emerald' : 'neutral'}>{j.status}</Badge></td>
                <td className="px-5 py-3.5 text-right space-x-1.5">
                  <button onClick={() => { setEditing({ ...j, deadline: j.deadline ? String(j.deadline).slice(0, 10) : '' }); setOpen(true); }} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"><Pencil className="h-3.5 w-3.5" /></button>
                  <button onClick={() => remove(j.id)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={7} className="px-5 py-10 text-center text-slate-400">No job or internship listings yet. Click “New Job Opening” or “New Internship”.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing?.id ? 'Edit Listing' : 'Create Career Listing'}>
        {editing && (
          <form onSubmit={save} className="space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="block text-xs font-semibold mb-1">Type</label><select className={inputClass} value={editing.listing_type} onChange={(e) => setEditing((p) => ({ ...p, listing_type: e.target.value }))}><option value="job">Job Opening</option><option value="internship">Internship</option></select></div>
              <div><label className="block text-xs font-semibold mb-1">Status</label><select className={inputClass} value={editing.status} onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}><option value="active">Active</option><option value="inactive">Inactive</option><option value="archived">Archived</option></select></div>
            </div>
            <div><label className="block text-xs font-semibold mb-1">Title *</label><input required className={inputClass} value={editing.title} onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))} /></div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div><label className="block text-xs font-semibold mb-1">Department *</label><input required className={inputClass} value={editing.department} onChange={(e) => setEditing((p) => ({ ...p, department: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Employment Type</label><input className={inputClass} value={editing.employment_type} onChange={(e) => setEditing((p) => ({ ...p, employment_type: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Work Mode</label><select className={inputClass} value={editing.work_mode} onChange={(e) => setEditing((p) => ({ ...p, work_mode: e.target.value }))}><option>On-site</option><option>Hybrid</option><option>Remote</option></select></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div><label className="block text-xs font-semibold mb-1">Location *</label><input required className={inputClass} value={editing.location} onChange={(e) => setEditing((p) => ({ ...p, location: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Openings</label><input type="number" min={1} className={inputClass} value={editing.openings_count} onChange={(e) => setEditing((p) => ({ ...p, openings_count: Number(e.target.value) }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Deadline</label><input type="date" className={inputClass} value={editing.deadline || ''} onChange={(e) => setEditing((p) => ({ ...p, deadline: e.target.value }))} /></div>
            </div>
            <div><label className="block text-xs font-semibold mb-1">Experience Required</label><input className={inputClass} value={editing.experience_required || ''} onChange={(e) => setEditing((p) => ({ ...p, experience_required: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Job Description *</label><textarea required rows={3} className={inputClass} value={editing.description} onChange={(e) => setEditing((p) => ({ ...p, description: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Responsibilities</label><textarea rows={2} className={inputClass} value={editing.responsibilities || ''} onChange={(e) => setEditing((p) => ({ ...p, responsibilities: e.target.value }))} /></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="block text-xs font-semibold mb-1">Required Skills</label><textarea rows={2} className={inputClass} value={editing.required_skills || ''} onChange={(e) => setEditing((p) => ({ ...p, required_skills: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Qualifications</label><textarea rows={2} className={inputClass} value={editing.qualifications || ''} onChange={(e) => setEditing((p) => ({ ...p, qualifications: e.target.value }))} /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-5 py-2 text-sm font-semibold text-white cursor-pointer"><Save className="h-4 w-4" /> Save Listing</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
