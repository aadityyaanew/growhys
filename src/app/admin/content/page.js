'use client';

import { useEffect, useState } from 'react';
import { Save, Loader2, CheckCircle2 } from 'lucide-react';

const SETTING_GROUPS = [
  {
    title: 'Corporate Identity & Credentials',
    note: 'Leave GST/IEC/MSME numbers blank to display only "Registered" status publicly.',
    fields: [
      { key: 'company_name', label: 'Company Name' },
      { key: 'company_type', label: 'Company Type' },
      { key: 'cin', label: 'CIN' },
      { key: 'managing_director', label: 'Managing Director' },
      { key: 'gst_status', label: 'GST Status' },
      { key: 'gst_number', label: 'GST Number (optional, confidential)' },
      { key: 'iec_status', label: 'IEC Status' },
      { key: 'iec_number', label: 'IEC Number (optional, confidential)' },
      { key: 'msme_status', label: 'MSME Status' },
      { key: 'msme_number', label: 'MSME Number (optional, confidential)' },
    ],
  },
  {
    title: 'Contact & Branding',
    fields: [
      { key: 'phone', label: 'Official Contact Number' },
      { key: 'email', label: 'Official Email' },
      { key: 'headquarters', label: 'Location / Region' },
      { key: 'tagline', label: 'Corporate Tagline' },
      { key: 'logo_url', label: 'Logo URL' },
    ],
  },
  {
    title: 'SEO & Footer',
    fields: [
      { key: 'seo_title', label: 'Default Meta Title' },
      { key: 'seo_description', label: 'Default Meta Description', textarea: true },
      { key: 'footer_summary', label: 'Footer Company Summary', textarea: true },
    ],
  },
];

export default function ContentManagerPage() {
  const [settings, setSettings] = useState({});
  const [sections, setSections] = useState([]);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/settings').then((r) => r.json()),
      fetch('/api/content').then((r) => r.json()),
    ]).then(([sData, cData]) => {
      setSettings(sData.settings || {});
      setSections(cData.sections || []);
    });
  }, []);

  async function saveSettings(e) {
    e.preventDefault();
    setSavingSettings(true);
    setSavedMsg('');
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings }),
    });
    setSavingSettings(false);
    if (res.ok) setSavedMsg('Corporate settings saved.');
  }

  async function saveSection(sec) {
    setSavedMsg('');
    const res = await fetch('/api/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sec),
    });
    if (res.ok) setSavedMsg(`Saved section "${sec.page_slug} / ${sec.section_key}".`);
  }

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0B1224]">Content &amp; Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage corporate credentials, contact information, SEO metadata, footer, and page sections.
        </p>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {savedMsg}
        </div>
      )}

      <form onSubmit={saveSettings} className="space-y-6">
        {SETTING_GROUPS.map((group) => (
          <div key={group.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0B1224]">{group.title}</h2>
              {group.note && <p className="text-xs text-slate-500 mt-0.5">{group.note}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {group.fields.map((f) => (
                <div key={f.key} className={f.textarea ? 'sm:col-span-2' : ''}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{f.label}</label>
                  {f.textarea ? (
                    <textarea
                      rows={3}
                      className={inputClass}
                      value={settings[f.key] ?? ''}
                      onChange={(e) => setSettings((p) => ({ ...p, [f.key]: e.target.value }))}
                    />
                  ) : (
                    <input
                      className={inputClass}
                      value={settings[f.key] ?? ''}
                      onChange={(e) => setSettings((p) => ({ ...p, [f.key]: e.target.value }))}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        <button
          type="submit"
          disabled={savingSettings}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-6 py-3 text-sm font-semibold text-white hover:bg-[#13203C] disabled:opacity-60 cursor-pointer"
        >
          {savingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save All Settings
        </button>
      </form>

      {/* Dynamic Page Sections */}
      <div className="space-y-4 pt-4">
        <h2 className="text-lg font-bold text-[#0B1224]">Editable Page Sections</h2>
        {sections.map((sec, idx) => (
          <div key={`${sec.page_slug}-${sec.section_key}`} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0052FF]">
                {sec.page_slug} / {sec.section_key}
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={Boolean(sec.is_published)}
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...sec, is_published: e.target.checked ? 1 : 0 };
                    setSections(next);
                  }}
                />
                Published
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Headline</label>
                <input
                  className={inputClass}
                  value={sec.title || ''}
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...sec, title: e.target.value };
                    setSections(next);
                  }}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={sec.subtitle || ''}
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...sec, subtitle: e.target.value };
                    setSections(next);
                  }}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Body Content</label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={sec.body || ''}
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...sec, body: e.target.value };
                    setSections(next);
                  }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => saveSection(sec)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0052FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0040CC] cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              Save Section
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
