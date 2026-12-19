'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Save } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';

const EMPTY = {
  title: '', slug: '', short_description: '', full_description: '',
  highlights_text: '', icon_name: 'Layers', accent_color: '#0052FF',
  is_featured: 1, is_published: 1, sort_order: 1,
};

export default function VerticalsManagerPage() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const res = await fetch('/api/verticals?all=1');
    const data = await res.json();
    setItems(data.verticals || []);
  }

  useEffect(() => { load(); }, []);

  async function handleSave(e) {
    e.preventDefault();
    const url = editing.id ? `/api/verticals/${editing.id}` : '/api/verticals';
    const res = await fetch(url, {
      method: editing.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    if (res.ok) { setOpen(false); load(); }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this vertical?')) return;
    await fetch(`/api/verticals/${id}`, { method: 'DELETE' });
    load();
  }

  const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Business Verticals</h1>
          <p className="mt-1 text-sm text-slate-500">Manage service pillars shown on the homepage and verticals page.</p>
        </div>
        <button onClick={() => { setEditing({ ...EMPTY }); setOpen(true); }} className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer">
          <Plus className="h-4 w-4" /> Add Vertical
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((v) => (
          <div key={v.id || v.slug} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <Badge tone={v.is_published ? 'emerald' : 'neutral'}>{v.is_published ? 'Published' : 'Hidden'}</Badge>
              <div className="flex gap-1.5">
                <button onClick={() => { setEditing({ ...v, highlights_text: Array.isArray(v.highlights_json) ? v.highlights_json.join('\n') : '' }); setOpen(true); }} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 cursor-pointer"><Pencil className="h-3.5 w-3.5" /></button>
                {v.id && <button onClick={() => handleDelete(v.id)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>}
              </div>
            </div>
            <h3 className="mt-3 text-base font-bold text-[#0B1224]">{v.title}</h3>
            <p className="mt-1.5 text-xs text-slate-600 line-clamp-3">{v.short_description}</p>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing?.id ? 'Edit Vertical' : 'Add Vertical'}>
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div><label className="block text-xs font-semibold mb-1">Title *</label><input required className={inputClass} value={editing.title} onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))} /></div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div><label className="block text-xs font-semibold mb-1">Icon</label><select className={inputClass} value={editing.icon_name} onChange={(e) => setEditing((p) => ({ ...p, icon_name: e.target.value }))}>{['TrendingUp','Building2','Compass','Cpu','Briefcase','Globe','Layers'].map((i) => <option key={i}>{i}</option>)}</select></div>
              <div><label className="block text-xs font-semibold mb-1">Accent</label><input type="color" className="h-10 w-full rounded-lg border border-slate-200" value={editing.accent_color || '#0052FF'} onChange={(e) => setEditing((p) => ({ ...p, accent_color: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Order</label><input type="number" className={inputClass} value={editing.sort_order} onChange={(e) => setEditing((p) => ({ ...p, sort_order: Number(e.target.value) }))} /></div>
            </div>
            <div><label className="block text-xs font-semibold mb-1">Short Description</label><textarea rows={2} className={inputClass} value={editing.short_description} onChange={(e) => setEditing((p) => ({ ...p, short_description: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Full Description</label><textarea rows={3} className={inputClass} value={editing.full_description || ''} onChange={(e) => setEditing((p) => ({ ...p, full_description: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Highlights (one per line)</label><textarea rows={4} className={inputClass} value={editing.highlights_text || ''} onChange={(e) => setEditing((p) => ({ ...p, highlights_text: e.target.value }))} /></div>
            <label className="inline-flex items-center gap-2 text-xs font-medium"><input type="checkbox" checked={Boolean(editing.is_published)} onChange={(e) => setEditing((p) => ({ ...p, is_published: e.target.checked ? 1 : 0 }))} /> Published</label>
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
