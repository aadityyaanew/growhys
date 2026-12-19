'use client';

import { useEffect, useState } from 'react';
import { FilePlus2, Download, Upload, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import {
  HR_DOCUMENT_TYPES,
  PORTAL_BRANDS,
  DEFAULT_OFFER_CLAUSES,
  DEFAULT_APPOINTMENT_CLAUSES,
  DEFAULT_LOI_CLAUSES,
} from '@/lib/portal/constants';
import { formatDate } from '@/lib/utils';

function defaultClausesFor(type) {
  if (type === 'Offer Letter' || type === 'Internship Offer Letter') return DEFAULT_OFFER_CLAUSES.join('\n');
  if (type === 'Appointment Letter') return DEFAULT_APPOINTMENT_CLAUSES.join('\n');
  if (type === 'Letter of Intent') return DEFAULT_LOI_CLAUSES.join('\n');
  return '';
}

export default function HrDocumentsPage() {
  const [docs, setDocs] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [open, setOpen] = useState(false);
  const [uploadingSig, setUploadingSig] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    employee_id: '',
    document_type: 'Offer Letter',
    assigned_brand: 'Growhys Innovations',
    issue_date: new Date().toISOString().slice(0, 10),
    title: '',
    clauses_text: defaultClausesFor('Offer Letter'),
    custom_remarks: '',
    signatory_name: 'Sanjeev Kumar',
    signatory_designation: 'Managing Director',
    signature_url: '',
    save_signature_default: true,
  });

  async function load() {
    const [dRes, eRes, tRes] = await Promise.all([
      fetch('/api/portal/documents').then((r) => r.json()),
      fetch('/api/portal/employees').then((r) => r.json()),
      fetch('/api/portal/templates').then((r) => r.json()),
    ]);
    setDocs(dRes.documents || []);
    setEmployees(eRes.employees || []);
    if (tRes?.settings) {
      setForm((p) => ({
        ...p,
        signatory_name: tRes.settings.signatory_name || p.signatory_name,
        signatory_designation: tRes.settings.signatory_designation || p.signatory_designation,
        signature_url: p.signature_url || tRes.settings.signatory_signature_url || '',
      }));
    }
  }
  useEffect(() => { load(); }, []);

  async function handleSignatureUpload(file) {
    if (!file) return;
    setError('');
    setUploadingSig(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'portal-signatures');
      const res = await fetch('/api/portal/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Signature upload failed.');
      else setForm((p) => ({ ...p, signature_url: data.url }));
    } catch {
      setError('Unable to upload signature image.');
    } finally {
      setUploadingSig(false);
    }
  }

  async function generate(e) {
    e.preventDefault();
    setError('');
    if (!form.signature_url) {
      setError('Please upload the Authorized Signatory signature image before publishing this document.');
      return;
    }
    const res = await fetch('/api/portal/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) { setOpen(false); load(); }
    else { const d = await res.json(); setError(d.error || 'Error generating document'); }
  }

  const input = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Employee Documents</h1>
          <p className="mt-1 text-sm text-slate-500">Auto-generate LOI, Offer, Appointment, Experience, Relieving &amp; Internship PDFs with brand letterhead.</p>
        </div>
        <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#071022] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer">
          <FilePlus2 className="h-4 w-4" /> Generate Document
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Doc Ref</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Brand</th>
              <th className="px-4 py-3">Issue Date</th>
              <th className="px-4 py-3 text-right">PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {docs.length ? docs.map((d) => (
              <tr key={d.id}>
                <td className="px-4 py-3 font-mono text-xs text-[#0052FF]">{d.document_number}</td>
                <td className="px-4 py-3 font-semibold text-[#0B1224]">{d.document_type}</td>
                <td className="px-4 py-3 text-xs">{d.full_name} ({d.employee_code})</td>
                <td className="px-4 py-3"><Badge tone="violet">{d.assigned_brand}</Badge></td>
                <td className="px-4 py-3 text-xs text-slate-500">{formatDate(d.issue_date)}</td>
                <td className="px-4 py-3 text-right">
                  <a href={`/api/portal/documents/${d.id}/pdf`} className="inline-flex items-center gap-1.5 rounded-lg bg-[#071022] px-3 py-1.5 text-xs font-semibold text-white">
                    <Download className="h-3.5 w-3.5" /> PDF
                  </a>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">No HR documents generated yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => { setOpen(false); setError(''); }} title="Generate HR Document PDF" maxWidth="max-w-3xl">
        <form onSubmit={generate} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold mb-1">Employee *</label>
              <select required className={input} value={form.employee_id} onChange={(e) => {
                const emp = employees.find((x) => String(x.id) === e.target.value);
                setForm((p) => ({ ...p, employee_id: e.target.value, assigned_brand: emp?.assigned_brand || p.assigned_brand }));
              }}>
                <option value="">Select Employee</option>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.employee_code} — {e.full_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Document Type *</label>
              <select className={input} value={form.document_type} onChange={(e) => setForm((p) => ({ ...p, document_type: e.target.value, clauses_text: defaultClausesFor(e.target.value) }))}>
                {HR_DOCUMENT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Brand Letterhead</label>
              <select className={input} value={form.assigned_brand} onChange={(e) => setForm((p) => ({ ...p, assigned_brand: e.target.value }))}>
                {PORTAL_BRANDS.map((b) => <option key={b.value} value={b.value}>{b.value}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Issue Date</label>
              <input type="date" className={input} value={form.issue_date} onChange={(e) => setForm((p) => ({ ...p, issue_date: e.target.value }))} />
            </div>
          </div>
          <div><label className="block text-xs font-semibold mb-1">Opening Statement / Summary (optional)</label><textarea rows={2} className={input} value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Auto-generated if left blank..." /></div>
          <div><label className="block text-xs font-semibold mb-1">Editable Terms &amp; Clauses (one per line)</label><textarea rows={8} className={`${input} text-xs font-mono`} value={form.clauses_text} onChange={(e) => setForm((p) => ({ ...p, clauses_text: e.target.value }))} /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="block text-xs font-semibold mb-1">Signatory Name</label><input className={input} value={form.signatory_name} onChange={(e) => setForm((p) => ({ ...p, signatory_name: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Signatory Designation</label><input className={input} value={form.signatory_designation} onChange={(e) => setForm((p) => ({ ...p, signatory_designation: e.target.value }))} /></div>
          </div>

          {/* Mandatory Authorized Signature Upload */}
          <div className={`rounded-2xl border p-4 space-y-3 ${form.signature_url ? 'border-emerald-200 bg-emerald-50/50' : 'border-amber-200 bg-amber-50/60'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#0B1224]">
                  Authorized Signatory Signature Image *
                </div>
                <div className="text-[11px] text-slate-600">
                  Required before publishing any letter or document. Embedded automatically onto the PDF.
                </div>
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#071022] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#13203C] cursor-pointer shrink-0">
                {uploadingSig ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                {uploadingSig ? 'Uploading...' : form.signature_url ? 'Change Signature' : 'Upload Signature'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => handleSignatureUpload(e.target.files?.[0])}
                />
              </label>
            </div>

            {form.signature_url ? (
              <div className="flex flex-wrap items-center gap-4">
                <div className="h-14 w-40 rounded-lg border border-slate-200 bg-white p-1.5 flex items-center justify-center">
                  <img src={form.signature_url} alt="Authorized Signature" className="h-full w-auto max-w-full object-contain" />
                </div>
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Signature ready for PDF embedding
                  </div>
                  <label className="flex items-center gap-2 text-[11px] text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.save_signature_default)}
                      onChange={(e) => setForm((p) => ({ ...p, save_signature_default: e.target.checked }))}
                    />
                    Save as default signature for future HR documents
                  </label>
                </div>
              </div>
            ) : (
              <div className="text-[11px] font-medium text-amber-800">
                Upload a transparent PNG or clean JPG signature (max 3 MB) to enable publishing.
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold cursor-pointer">Cancel</button>
            <button
              type="submit"
              disabled={!form.signature_url || uploadingSig}
              className="rounded-xl bg-[#071022] px-5 py-2 text-sm font-semibold text-white disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              Save &amp; Generate PDF
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
