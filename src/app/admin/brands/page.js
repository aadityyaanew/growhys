'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Save } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';

const EMPTY = {
  name: '', slug: '', tagline: '', category: '', short_description: '', full_description: '',
  features_text: '', logo_url: '', accent_color: '#0052FF', secondary_color: '#6D28D9',
  website_url: '', cta_label: 'Explore Brand', status: 'active', sort_order: 1,
};

export default function BrandsManagerPage() {
  const [brands, setBrands] = useState([]);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const res = await fetch('/api/brands?all=1');
    const data = await res.json();
    setBrands(data.brands || []);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setEditing({ ...EMPTY });
    setOpen(true);
  }

  function openEdit(b) {
    setEditing({
      ...b,
      features_text: Array.isArray(b.features_json) ? b.features_json.join('\n') : '',
    });
    setOpen(true);
  }

  async function handleLogoUpload(file) {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'brands');
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.url) setEditing((p) => ({ ...p, logo_url: data.url }));
  }

  async function handleSave(e) {
    e.preventDefault();
    const method = editing.id ? 'PUT' : 'POST';
    const url = editing.id ? `/api/brands/${editing.id}` : '/api/brands';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      setOpen(false);
      load();
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this brand?')) return;
    await fetch(`/api/brands/${id}`, { method: 'DELETE' });
    load();
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Brand Management</h1>
          <p className="mt-1 text-sm text-slate-500">Add, edit, upload logos, reorder, and manage Hyskilled, Compare Degree, and future brands.</p>
        </div>
        <button onClick={openNew} className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer">
          <Plus className="h-4 w-4" /> Add Brand
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {brands.map((b) => (
          <div key={b.id || b.slug} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge tone={b.status === 'active' ? 'emerald' : 'neutral'}>{b.status}</Badge>
                <h3 className="mt-2 text-xl font-bold text-[#0B1224]">{b.name}</h3>
                <p className="text-xs font-medium text-slate-500">{b.tagline}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => openEdit(b)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 cursor-pointer"><Pencil className="h-4 w-4" /></button>
                {b.id && <button onClick={() => handleDelete(b.id)} className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="h-4 w-4" /></button>}
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600 line-clamp-3">{b.short_description}</p>
            <div className="mt-4 text-xs text-slate-500">Order: {b.sort_order} • {b.website_url}</div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing?.id ? 'Edit Brand' : 'Add New Brand'}>
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="block text-xs font-semibold mb-1">Brand Name *</label><input required className={inputClass} value={editing.name} onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Tagline</label><input className={inputClass} value={editing.tagline || ''} onChange={(e) => setEditing((p) => ({ ...p, tagline: e.target.value }))} /></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><label className="block text-xs font-semibold mb-1">Category</label><input className={inputClass} value={editing.category || ''} onChange={(e) => setEditing((p) => ({ ...p, category: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Website URL</label><input className={inputClass} value={editing.website_url || ''} onChange={(e) => setEditing((p) => ({ ...p, website_url: e.target.value }))} /></div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div><label className="block text-xs font-semibold mb-1">Status</label><select className={inputClass} value={editing.status} onChange={(e) => setEditing((p) => ({ ...p, status: e.target.value }))}><option value="active">Active</option><option value="inactive">Inactive</option><option value="coming_soon">Coming Soon</option></select></div>
              <div><label className="block text-xs font-semibold mb-1">Primary Color</label><input type="color" className="h-10 w-full rounded-lg border border-slate-200" value={editing.accent_color || '#0052FF'} onChange={(e) => setEditing((p) => ({ ...p, accent_color: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Sort Order</label><input type="number" className={inputClass} value={editing.sort_order} onChange={(e) => setEditing((p) => ({ ...p, sort_order: Number(e.target.value) }))} /></div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Brand Logo</label>
              <div className="flex items-center gap-3">
                <input className={inputClass} value={editing.logo_url || ''} onChange={(e) => setEditing((p) => ({ ...p, logo_url: e.target.value }))} placeholder="https://... or upload" />
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 cursor-pointer shrink-0">
                  <Upload className="h-3.5 w-3.5" /> Upload
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => handleLogoUpload(e.target.files?.[0])} />
                </label>
              </div>
            </div>
            <div><label className="block text-xs font-semibold mb-1">Short Description</label><textarea rows={2} className={inputClass} value={editing.short_description || ''} onChange={(e) => setEditing((p) => ({ ...p, short_description: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Full Description</label><textarea rows={3} className={inputClass} value={editing.full_description || ''} onChange={(e) => setEditing((p) => ({ ...p, full_description: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Key Features (one per line)</label><textarea rows={4} className={inputClass} value={editing.features_text || ''} onChange={(e) => setEditing((p) => ({ ...p, features_text: e.target.value }))} /></div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-5 py-2 text-sm font-semibold text-white cursor-pointer"><Save className="h-4 w-4" /> Save Brand</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
