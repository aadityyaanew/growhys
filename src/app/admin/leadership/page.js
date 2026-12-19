'use client';

import { useEffect, useState } from 'react';
import { Save, Upload, Plus } from 'lucide-react';
import Modal from '@/components/ui/Modal';

export default function LeadershipManagerPage() {
  const [leaders, setLeaders] = useState([]);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const res = await fetch('/api/leadership?all=1');
    const data = await res.json();
    setLeaders(data.leaders || []);
  }
  useEffect(() => { load(); }, []);

  async function uploadPhoto(file) {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'leadership');
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.url) setEditing((p) => ({ ...p, photo_url: data.url }));
  }

  async function save(e) {
    e.preventDefault();
    const res = await fetch('/api/leadership', {
      method: editing.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    if (res.ok) { setOpen(false); load(); }
  }

  const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Leadership Profiles</h1>
          <p className="mt-1 text-sm text-slate-500">Update Managing Director biography, portrait, and leadership philosophy.</p>
        </div>
        <button onClick={() => { setEditing({ full_name: '', designation: '', photo_url: '', short_bio: '', philosophy: '', email: '', is_published: 1, sort_order: 1 }); setOpen(true); }} className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer">
          <Plus className="h-4 w-4" /> Add Leader
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {leaders.map((l) => (
          <div key={l.id || l.full_name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex gap-4">
            <div className="h-16 w-16 rounded-2xl bg-[#0B1224] text-white flex items-center justify-center font-bold overflow-hidden shrink-0">
              {l.photo_url ? <img src={l.photo_url} alt={l.full_name} className="h-full w-full object-cover" /> : l.full_name?.charAt(0)}
            </div>
            <div className="flex-1">
              <div className="text-xs font-semibold text-[#0052FF]">{l.designation}</div>
              <h3 className="text-lg font-bold text-[#0B1224]">{l.full_name}</h3>
              <p className="mt-1 text-xs text-slate-600 line-clamp-3">{l.short_bio}</p>
              <button onClick={() => { setEditing({ ...l }); setOpen(true); }} className="mt-3 text-xs font-semibold text-[#0052FF] hover:underline cursor-pointer">Edit Profile</button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing?.id ? 'Edit Leader Profile' : 'Add Leader'}>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="block text-xs font-semibold mb-1">Full Name *</label><input required className={inputClass} value={editing.full_name} onChange={(e) => setEditing((p) => ({ ...p, full_name: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Designation *</label><input required className={inputClass} value={editing.designation} onChange={(e) => setEditing((p) => ({ ...p, designation: e.target.value }))} /></div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Portrait Photo</label>
              <div className="flex gap-2">
                <input className={inputClass} value={editing.photo_url || ''} onChange={(e) => setEditing((p) => ({ ...p, photo_url: e.target.value }))} />
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold cursor-pointer shrink-0">
                  <Upload className="h-3.5 w-3.5" /> Upload
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => uploadPhoto(e.target.files?.[0])} />
                </label>
              </div>
            </div>
            <div><label className="block text-xs font-semibold mb-1">Short Biography</label><textarea rows={3} className={inputClass} value={editing.short_bio || ''} onChange={(e) => setEditing((p) => ({ ...p, short_bio: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Leadership Philosophy</label><textarea rows={2} className={inputClass} value={editing.philosophy || ''} onChange={(e) => setEditing((p) => ({ ...p, philosophy: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Email</label><input className={inputClass} value={editing.email || ''} onChange={(e) => setEditing((p) => ({ ...p, email: e.target.value }))} /></div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-5 py-2 text-sm font-semibold text-white cursor-pointer"><Save className="h-4 w-4" /> Save</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
