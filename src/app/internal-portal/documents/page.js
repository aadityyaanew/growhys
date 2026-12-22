'use client';

import { useEffect, useState } from 'react';
import { FilePlus2, Download, Eye, Upload, AlertCircle, CheckCircle2, Loader2, Trash2, Mail, Send } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import {
  HR_DOCUMENT_TYPES,
  PORTAL_BRANDS,
  DEFAULT_OFFER_CLAUSES,
  DEFAULT_APPOINTMENT_CLAUSES,
  DEFAULT_LOI_CLAUSES,
} from '@/lib/portal/constants';
import {
  isSalaryDocType,
  isInternshipDocType,
  hasInternshipDuration,
  isLwdDocType,
  calculateSalaryBreakdown,
} from '@/lib/portal/salary';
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
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [sendDoc, setSendDoc] = useState(null);
  const [sendTo, setSendTo] = useState('');
  const [sendMessage, setSendMessage] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sendSuccess, setSendSuccess] = useState('');
  const [lastCreatedDoc, setLastCreatedDoc] = useState(null);

  function openSendModal(doc) {
    const defaultEmail = doc.personal_email || doc.official_email || '';
    setSendDoc(doc);
    setSendTo(defaultEmail);
    setSendMessage('');
    setSendError('');
    setSendSuccess('');
  }

  async function handleSendEmail(e) {
    e.preventDefault();
    if (!sendDoc) return;
    setSendError('');
    setSendSuccess('');
    setSendingEmail(true);
    try {
      const res = await fetch(`/api/portal/documents/${sendDoc.id}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to: sendTo.trim(), message: sendMessage.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSendError(data.error || 'Failed to send email.');
      } else {
        setSendSuccess(`Sent ${sendDoc.document_number}.pdf to ${data.to}`);
        setLastCreatedDoc(null);
      }
    } catch {
      setSendError('Unable to reach server while sending email.');
    } finally {
      setSendingEmail(false);
    }
  }

  useEffect(() => {
    fetch('/api/portal/auth/me')
      .then((r) => r.json())
      .then((d) => setIsSuperAdmin(d?.user?.role === 'super_admin'))
      .catch(() => {});
  }, []);

  async function removeDoc(d) {
    if (!confirm(`Delete ${d.document_type} (${d.document_number}) for ${d.full_name}?`)) return;
    const res = await fetch(`/api/portal/documents?id=${d.id}`, { method: 'DELETE' });
    if (res.ok) load();
    else { const data = await res.json(); alert(data.error || 'Failed to delete document'); }
  }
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
    signature_url: '/images/sign.png',
    save_signature_default: true,
    // Compensation (Offer, Appointment, Promotion, Salary Revision)
    salary_basis: 'monthly',
    fixed_salary: '',
    variable_salary: '',
    deduct_pf: false,
    deduct_esi: false,
    deduct_pt: false,
    pt_amount: 200,
    deduct_tds: false,
    tds_percent: 10,
    // Internship Stipend & Duration
    internship_type: 'paid',
    stipend_amount: '',
    internship_duration: '',
    // Exit / Relieving / Experience / Internship Completion
    last_working_day: '',
  });

  const showSalarySection = isSalaryDocType(form.document_type);
  const showInternshipSection = isInternshipDocType(form.document_type);
  const showInternshipDuration = hasInternshipDuration(form.document_type);
  const showLwdField = isLwdDocType(form.document_type);
  const salaryPreview = showSalarySection
    ? calculateSalaryBreakdown({
        fixed_salary: Number(form.fixed_salary || 0),
        variable_salary: Number(form.variable_salary || 0),
        salary_basis: form.salary_basis,
        deduct_pf: form.deduct_pf,
        deduct_esi: form.deduct_esi,
        deduct_pt: form.deduct_pt,
        pt_amount: form.pt_amount,
        deduct_tds: form.deduct_tds,
        tds_percent: form.tds_percent,
      })
    : null;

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
        signature_url: tRes.settings.signatory_signature_url || p.signature_url || '/images/sign.png',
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
    if (showInternshipSection && form.internship_type === 'paid' && Number(form.stipend_amount || 0) <= 0) {
      setError('Please enter a valid monthly stipend amount for a paid internship.');
      return;
    }
    if (showInternshipDuration && !String(form.internship_duration || '').trim()) {
      setError(`Please enter the Internship Duration for ${form.document_type}.`);
      return;
    }
    if (showLwdField && !String(form.last_working_day || '').trim()) {
      setError(`Please select the Last Working Day (LWD) for ${form.document_type}.`);
      return;
    }
    const res = await fetch('/api/portal/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const created = await res.json();
      const emp = employees.find((x) => String(x.id) === String(form.employee_id));
      setOpen(false);
      await load();
      if (created?.id) {
        setLastCreatedDoc({
          id: created.id,
          document_number: created.document_number,
          document_type: form.document_type,
          assigned_brand: form.assigned_brand,
          full_name: emp?.full_name || 'Employee',
          personal_email: emp?.personal_email || '',
          official_email: emp?.official_email || '',
        });
      }
    }
    else { const d = await res.json(); setError(d.error || 'Error generating document'); }
  }

  const input = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Employee Documents</h1>
          <p className="mt-1 text-sm text-slate-500">Auto-generate LOI, Offer, Appointment, Experience, Relieving &amp; Internship PDFs with organization letterhead.</p>
        </div>
        <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#071022] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer">
          <FilePlus2 className="h-4 w-4" /> Generate Document
        </button>
      </div>

      {lastCreatedDoc && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              <strong>{lastCreatedDoc.document_type}</strong> (<span className="font-mono text-xs">{lastCreatedDoc.document_number}</span>) created for <strong>{lastCreatedDoc.full_name}</strong>.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`/api/portal/documents/${lastCreatedDoc.id}/pdf?inline=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <Eye className="h-3.5 w-3.5" /> View PDF
            </a>
            <a
              href={`/api/portal/documents/${lastCreatedDoc.id}/pdf`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#071022] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B1936]"
            >
              <Download className="h-3.5 w-3.5" /> Download
            </a>
            {isSuperAdmin && (
              <button
                type="button"
                onClick={() => openSendModal(lastCreatedDoc)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0052FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0041CC] cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5" /> Send to Employee Email
              </button>
            )}
            <button
              type="button"
              onClick={() => setLastCreatedDoc(null)}
              className="rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Doc Ref</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Brand</th>
              <th className="px-4 py-3">Issue Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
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
                  <div className="inline-flex items-center gap-1.5">
                    <a
                      href={`/api/portal/documents/${d.id}/pdf?inline=1`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View PDF"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0B1224] hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </a>
                    <a href={`/api/portal/documents/${d.id}/pdf`} className="inline-flex items-center gap-1.5 rounded-lg bg-[#071022] px-3 py-1.5 text-xs font-semibold text-white">
                      <Download className="h-3.5 w-3.5" /> PDF
                    </a>
                    {isSuperAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => openSendModal(d)}
                          title="Send PDF to employee email"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#0052FF] hover:bg-blue-100 cursor-pointer"
                        >
                          <Mail className="h-3.5 w-3.5" /> Send
                        </button>
                        <button type="button" onClick={() => removeDoc(d)} title="Delete document" className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                      </>
                    )}
                  </div>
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
                setForm((p) => ({
                  ...p,
                  employee_id: e.target.value,
                  assigned_brand: emp?.assigned_brand || p.assigned_brand,
                  last_working_day: p.last_working_day || (emp?.exit_date ? String(emp.exit_date).slice(0, 10) : ''),
                }));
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
              <label className="block text-xs font-semibold mb-1">Organization Letterhead</label>
              <select className={input} value={form.assigned_brand} onChange={(e) => setForm((p) => ({ ...p, assigned_brand: e.target.value }))}>
                {PORTAL_BRANDS.map((b) => <option key={b.value} value={b.value}>{b.value}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Issue Date</label>
              <input type="date" className={input} value={form.issue_date} onChange={(e) => setForm((p) => ({ ...p, issue_date: e.target.value }))} />
            </div>
            {showInternshipDuration && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">
                  Internship Duration *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 3 Months (01 Jun 2026 – 31 Aug 2026)"
                  className={input}
                  value={form.internship_duration}
                  onChange={(e) => setForm((p) => ({ ...p, internship_duration: e.target.value }))}
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Required for {form.document_type}. Printed in the PDF details summary.
                </p>
              </div>
            )}
            {showLwdField && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">
                  Last Working Day (LWD) *
                </label>
                <input
                  type="date"
                  required
                  className={input}
                  value={form.last_working_day}
                  onChange={(e) => setForm((p) => ({ ...p, last_working_day: e.target.value }))}
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Required for {form.document_type}. Printed in the PDF employee details summary.
                </p>
              </div>
            )}
          </div>

          {/* Salary Structure Builder (Offer, Appointment, Promotion, Salary Revision) */}
          {showSalarySection && salaryPreview && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1224]">
                    Salary Structure &amp; Auto-Breakdown
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Enter Fixed &amp; Variable amounts — salary brackets and PDF table fill automatically.
                  </p>
                </div>
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, salary_basis: 'monthly' }))}
                    className={`rounded-md px-3 py-1 cursor-pointer ${form.salary_basis === 'monthly' ? 'bg-[#071022] text-white' : 'text-slate-600'}`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, salary_basis: 'annual' }))}
                    className={`rounded-md px-3 py-1 cursor-pointer ${form.salary_basis === 'annual' ? 'bg-[#071022] text-white' : 'text-slate-600'}`}
                  >
                    Annual
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Fixed Salary ({form.salary_basis === 'annual' ? 'Per Year' : 'Per Month'}) — INR
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder={form.salary_basis === 'annual' ? 'e.g. 600000' : 'e.g. 50000'}
                    className={input}
                    value={form.fixed_salary}
                    onChange={(e) => setForm((p) => ({ ...p, fixed_salary: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Variable Salary ({form.salary_basis === 'annual' ? 'Per Year' : 'Per Month'}) — INR
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    placeholder={form.salary_basis === 'annual' ? 'e.g. 120000' : 'e.g. 10000'}
                    className={input}
                    value={form.variable_salary}
                    onChange={(e) => setForm((p) => ({ ...p, variable_salary: e.target.value }))}
                  />
                </div>
              </div>

              {/* Statutory Deduction Toggles */}
              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-slate-600">Deduct:</span>
                <label className="inline-flex items-center gap-1.5 font-medium text-[#0B1224] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.deduct_pf)}
                    onChange={(e) => setForm((p) => ({ ...p, deduct_pf: e.target.checked }))}
                  />
                  PF Deduction
                </label>
                <label className="inline-flex items-center gap-1.5 font-medium text-[#0B1224] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.deduct_esi)}
                    onChange={(e) => setForm((p) => ({ ...p, deduct_esi: e.target.checked }))}
                  />
                  ESI Deduction
                </label>
                <label className="inline-flex items-center gap-1.5 font-medium text-[#0B1224] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.deduct_pt)}
                    onChange={(e) => setForm((p) => ({ ...p, deduct_pt: e.target.checked }))}
                  />
                  Prof. Tax
                </label>
                {form.deduct_pt && (
                  <label className="inline-flex items-center gap-1.5 text-slate-600">
                    <span>₹/mo</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-xs text-[#0B1224]"
                      value={form.pt_amount}
                      onChange={(e) => setForm((p) => ({ ...p, pt_amount: e.target.value }))}
                    />
                  </label>
                )}
                <label className="inline-flex items-center gap-1.5 font-medium text-[#0B1224] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.deduct_tds)}
                    onChange={(e) => setForm((p) => ({ ...p, deduct_tds: e.target.checked }))}
                  />
                  TDS
                </label>
                {form.deduct_tds && (
                  <label className="inline-flex items-center gap-1.5 text-slate-600">
                    <span>Rate %</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs text-[#0B1224]"
                      value={form.tds_percent}
                      onChange={(e) => setForm((p) => ({ ...p, tds_percent: e.target.value }))}
                    />
                  </label>
                )}
              </div>

              {/* Live Auto-Calculated Preview */}
              {(salaryPreview.fixed_monthly > 0 || salaryPreview.variable_monthly > 0) && (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                  <table className="w-full text-xs">
                    <thead className="bg-[#071022] text-white">
                      <tr>
                        <th className="px-3 py-2 text-left font-semibold">Salary Component</th>
                        <th className="px-3 py-2 text-right font-semibold">Monthly (INR)</th>
                        <th className="px-3 py-2 text-right font-semibold">Annual (INR)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {salaryPreview.earnings.map((row) => (
                        <tr key={row.label}>
                          <td className="px-3 py-1.5 text-slate-700">{row.label}</td>
                          <td className="px-3 py-1.5 text-right font-mono">{row.monthly.toLocaleString('en-IN')}</td>
                          <td className="px-3 py-1.5 text-right font-mono">{row.annual.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                      <tr className="bg-slate-50 font-semibold text-[#0B1224]">
                        <td className="px-3 py-1.5">Total Fixed Salary (Gross)</td>
                        <td className="px-3 py-1.5 text-right font-mono">{salaryPreview.fixed_monthly.toLocaleString('en-IN')}</td>
                        <td className="px-3 py-1.5 text-right font-mono">{salaryPreview.fixed_annual.toLocaleString('en-IN')}</td>
                      </tr>
                      {salaryPreview.deductions.map((row) => (
                        <tr key={row.label} className="text-rose-700 bg-rose-50/40">
                          <td className="px-3 py-1.5">Less: {row.label}</td>
                          <td className="px-3 py-1.5 text-right font-mono">-{row.monthly.toLocaleString('en-IN')}</td>
                          <td className="px-3 py-1.5 text-right font-mono">-{row.annual.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                      <tr className="bg-emerald-50 font-semibold text-emerald-800">
                        <td className="px-3 py-1.5">Net Fixed In-Hand (Est.)</td>
                        <td className="px-3 py-1.5 text-right font-mono">{salaryPreview.net_monthly.toLocaleString('en-IN')}</td>
                        <td className="px-3 py-1.5 text-right font-mono">{salaryPreview.net_annual.toLocaleString('en-IN')}</td>
                      </tr>
                      {salaryPreview.variable_monthly > 0 && (
                        <tr>
                          <td className="px-3 py-1.5 text-slate-700">Variable / Performance Pay</td>
                          <td className="px-3 py-1.5 text-right font-mono">{salaryPreview.variable_monthly.toLocaleString('en-IN')}</td>
                          <td className="px-3 py-1.5 text-right font-mono">{salaryPreview.variable_annual.toLocaleString('en-IN')}</td>
                        </tr>
                      )}
                      <tr className="bg-[#0052FF]/10 font-bold text-[#0B1224]">
                        <td className="px-3 py-2">Total Cost to Company (CTC)</td>
                        <td className="px-3 py-2 text-right font-mono">₹{salaryPreview.total_ctc_monthly.toLocaleString('en-IN')}</td>
                        <td className="px-3 py-2 text-right font-mono">₹{salaryPreview.total_ctc_annual.toLocaleString('en-IN')}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Internship Compensation Builder */}
          {showInternshipSection && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1224]">
                    Internship Compensation
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Specify whether this internship is Paid or Unpaid.
                  </p>
                </div>
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, internship_type: 'paid' }))}
                    className={`rounded-md px-3.5 py-1 cursor-pointer ${form.internship_type === 'paid' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}
                  >
                    Paid
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, internship_type: 'unpaid', stipend_amount: '' }))}
                    className={`rounded-md px-3.5 py-1 cursor-pointer ${form.internship_type === 'unpaid' ? 'bg-[#071022] text-white' : 'text-slate-600'}`}
                  >
                    Unpaid
                  </button>
                </div>
              </div>

              {form.internship_type === 'paid' ? (
                <div className="max-w-xs">
                  <label className="block text-xs font-semibold mb-1">Monthly Stipend Amount (INR) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="1"
                    placeholder="e.g. 10000"
                    className={input}
                    value={form.stipend_amount}
                    onChange={(e) => setForm((p) => ({ ...p, stipend_amount: e.target.value }))}
                  />
                </div>
              ) : (
                <p className="text-xs text-slate-600 bg-white rounded-xl border border-slate-200 px-3.5 py-2.5">
                  The generated PDF will state that this is an <strong>Unpaid Internship</strong> with no monetary stipend.
                </p>
              )}
            </div>
          )}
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

      <Modal
        open={Boolean(sendDoc)}
        onClose={() => { if (!sendingEmail) { setSendDoc(null); setSendError(''); setSendSuccess(''); } }}
        title="Send Document via Email"
        maxWidth="max-w-lg"
      >
        {sendDoc && (
          <form onSubmit={handleSendEmail} className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 space-y-0.5">
              <div className="font-semibold text-[#0B1224]">{sendDoc.document_type}</div>
              <div>
                {sendDoc.full_name} &middot; <span className="font-mono text-[#0052FF]">{sendDoc.document_number}.pdf</span>
              </div>
            </div>

            {sendError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{sendError}</span>
              </div>
            )}

            {sendSuccess && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{sendSuccess}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1">Recipient Email *</label>
              <input
                type="email"
                required
                className={input}
                placeholder="employee@example.com"
                value={sendTo}
                onChange={(e) => setSendTo(e.target.value)}
              />
              {(sendDoc.personal_email || sendDoc.official_email) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {sendDoc.personal_email && (
                    <button
                      type="button"
                      onClick={() => setSendTo(sendDoc.personal_email)}
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium cursor-pointer ${sendTo === sendDoc.personal_email ? 'border-[#0052FF] bg-blue-50 text-[#0052FF]' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      Personal: {sendDoc.personal_email}
                    </button>
                  )}
                  {sendDoc.official_email && (
                    <button
                      type="button"
                      onClick={() => setSendTo(sendDoc.official_email)}
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium cursor-pointer ${sendTo === sendDoc.official_email ? 'border-[#0052FF] bg-blue-50 text-[#0052FF]' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      Official: {sendDoc.official_email}
                    </button>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Optional Message</label>
              <textarea
                rows={3}
                className={input}
                placeholder="Add a brief note to include in the email body (e.g., joining instructions or deadline to sign)..."
                value={sendMessage}
                onChange={(e) => setSendMessage(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setSendDoc(null); setSendError(''); setSendSuccess(''); }}
                disabled={sendingEmail}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {sendSuccess ? 'Close' : 'Cancel'}
              </button>
              {!sendSuccess && (
                <button
                  type="submit"
                  disabled={sendingEmail || !sendTo.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0052FF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0041CC] disabled:opacity-50 cursor-pointer"
                >
                  {sendingEmail ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {sendingEmail ? 'Sending...' : 'Send Email with PDF'}
                </button>
              )}
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
