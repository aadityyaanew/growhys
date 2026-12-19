'use client';

import { useEffect, useState } from 'react';
import { Save, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function ImpactManagerPage() {
  const [metrics, setMetrics] = useState([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/impact?all=1').then((r) => r.json()).then((d) => setMetrics(d.metrics || []));
  }, []);

  async function save(e) {
    e.preventDefault();
    setSaved(false);
    const res = await fetch('/api/impact', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ metrics }),
    });
    if (res.ok) setSaved(true);
  }

  const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0B1224]">Impact Metrics</h1>
        <p className="mt-1 text-sm text-slate-500">Enter only verified organizational figures. Unverified metrics display honestly as “Updating Soon”.</p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
        <span>Numbers are displayed publicly only when both a value is entered and the “Verified” toggle is checked.</span>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4" /> Impact metrics updated.
        </div>
      )}

      <form onSubmit={save} className="space-y-4">
        {metrics.map((m, idx) => (
          <div key={m.id || m.metric_key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs grid gap-4 sm:grid-cols-12 items-end">
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Label</label>
              <input className={inputClass} value={m.label} onChange={(e) => { const n = [...metrics]; n[idx] = { ...m, label: e.target.value }; setMetrics(n); }} />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Verified Number</label>
              <input type="number" className={inputClass} value={m.value_number ?? ''} placeholder="Blank if unverified" onChange={(e) => { const n = [...metrics]; n[idx] = { ...m, value_number: e.target.value }; setMetrics(n); }} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Suffix</label>
              <input className={inputClass} value={m.suffix ?? '+'} onChange={(e) => { const n = [...metrics]; n[idx] = { ...m, suffix: e.target.value }; setMetrics(n); }} />
            </div>
            <div className="sm:col-span-3 flex flex-col gap-2 pb-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700"><input type="checkbox" checked={Boolean(m.is_verified)} onChange={(e) => { const n = [...metrics]; n[idx] = { ...m, is_verified: e.target.checked ? 1 : 0 }; setMetrics(n); }} /> Verified</label>
              <label className="inline-flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={Boolean(m.is_published)} onChange={(e) => { const n = [...metrics]; n[idx] = { ...m, is_published: e.target.checked ? 1 : 0 }; setMetrics(n); }} /> Published</label>
            </div>
            <div className="sm:col-span-12">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <input className={inputClass} value={m.description || ''} onChange={(e) => { const n = [...metrics]; n[idx] = { ...m, description: e.target.value }; setMetrics(n); }} />
            </div>
          </div>
        ))}
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-6 py-3 text-sm font-semibold text-white cursor-pointer">
          <Save className="h-4 w-4" /> Save Verified Metrics
        </button>
      </form>
    </div>
  );
}
