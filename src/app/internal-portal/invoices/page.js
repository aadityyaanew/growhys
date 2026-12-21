'use client';

import { useEffect, useState, useMemo } from 'react';
import { Plus, Upload, Download, Trash2, CheckCircle2, Loader2 } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { PORTAL_BRANDS, INVOICE_STATUSES, INVOICE_CATEGORIES } from '@/lib/portal/constants';
import { formatDate } from '@/lib/utils';

const EMPTY_SERVICE_ITEM = { description: 'Education Marketing & Consulting Services', quantity: 1, unit_price: 50000, gst_rate: 18 };
const EMPTY_ITEMISED_ITEM = { student_name: '', lead_id: '', university: '', program: '', specialisation: '', base_commissionable: 0, commission_percent: 0, gst_rate: 18 };

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [brand, setBrand] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadingSig, setUploadingSig] = useState(false);

  const [genForm, setGenForm] = useState({
    invoice_number: '',
    invoice_mode: 'service', // 'service' | 'itemised'
    ref_label: 'Lead ID', // 'Lead ID' | 'Application No.'
    assigned_brand: 'Growhys Innovations',
    invoice_date: new Date().toISOString().slice(0, 10),
    due_date: '',
    issued_to_name: '',
    issued_to_gstin: '',
    issued_to_pan: '',
    issued_to_address: '',
    place_of_supply: '',
    issued_by_gstin: '',
    gst_applicable: true,
    tax_type: 'cgst_sgst',
    payment_terms: 'Net 15 Days',
    bank_details: '',
    upi_info: '',
    save_bank_default: true,
    signatory_name: 'Sanjeev Kumar',
    signatory_designation: 'Managing Director',
    signature_url: '',
    save_signature_default: true,
    service_items: [{ ...EMPTY_SERVICE_ITEM }],
    itemised_items: [{ ...EMPTY_ITEMISED_ITEM }],
  });

  const [upForm, setUpForm] = useState({
    invoice_number: '', assigned_brand: 'Growhys Innovations',
    issued_by_name: '', issued_to_name: 'Growhys Innovations Private Limited',
    invoice_date: new Date().toISOString().slice(0, 10), total_amount: '', gst_amount: '',
    invoice_category: 'Vendor Expense', payment_status: 'Pending', remarks: '',
  });
  const [upFile, setUpFile] = useState(null);

  async function load() {
    const qs = brand !== 'all' ? `?brand=${encodeURIComponent(brand)}` : '';
    const [invRes, setRes] = await Promise.all([
      fetch(`/api/portal/invoices${qs}`).then((r) => r.json()),
      fetch('/api/portal/templates').then((r) => r.json()),
    ]);
    setInvoices(invRes.invoices || []);
    if (setRes?.settings) {
      setGenForm((p) => ({
        ...p,
        bank_details: p.bank_details || setRes.settings.bank_details || '',
        upi_info: p.upi_info || setRes.settings.upi_info || '',
        issued_by_gstin: p.issued_by_gstin || setRes.settings.gstin || '',
        signatory_name: setRes.settings.signatory_name || p.signatory_name,
        signatory_designation: setRes.settings.signatory_designation || p.signatory_designation,
        signature_url: p.signature_url || setRes.settings.signatory_signature_url || '',
      }));
    }
  }
  useEffect(() => { load(); }, [brand]);

  // Live totals calculation
  const totals = useMemo(() => {
    let base = 0;
    let gst = 0;
    if (genForm.invoice_mode === 'itemised') {
      for (const it of genForm.itemised_items) {
        const lineBase = (Number(it.base_commissionable || 0) * Number(it.commission_percent || 0)) / 100;
        const lineGst = genForm.gst_applicable ? (lineBase * Number(it.gst_rate || 0)) / 100 : 0;
        base += lineBase;
        gst += lineGst;
      }
    } else {
      for (const it of genForm.service_items) {
        const lineBase = Number(it.quantity || 1) * Number(it.unit_price || 0);
        const lineGst = genForm.gst_applicable ? (lineBase * Number(it.gst_rate || 0)) / 100 : 0;
        base += lineBase;
        gst += lineGst;
      }
    }
    return {
      base: Number(base.toFixed(2)),
      cgst: genForm.gst_applicable && genForm.tax_type === 'cgst_sgst' ? Number((gst / 2).toFixed(2)) : 0,
      sgst: genForm.gst_applicable && genForm.tax_type === 'cgst_sgst' ? Number((gst / 2).toFixed(2)) : 0,
      igst: genForm.gst_applicable && genForm.tax_type === 'igst' ? Number(gst.toFixed(2)) : 0,
      gst: Number(gst.toFixed(2)),
      total: Number((base + gst).toFixed(2)),
    };
  }, [genForm]);

  async function handleSignatureUpload(file) {
    if (!file) return;
    setUploadingSig(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'portal-signatures');
      const res = await fetch('/api/portal/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) setGenForm((p) => ({ ...p, signature_url: data.url }));
      else alert(data.error || 'Upload failed');
    } finally {
      setUploadingSig(false);
    }
  }

  async function submitGenerated(e) {
    e.preventDefault();
    const payload = {
      ...genForm,
      items: genForm.invoice_mode === 'itemised' ? genForm.itemised_items : genForm.service_items,
    };
    const res = await fetch('/api/portal/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setCreateOpen(false);
      load();
    } else {
      const d = await res.json();
      alert(d.error || 'Error creating invoice');
    }
  }

  async function submitUpload(e) {
    e.preventDefault();
    if (!upFile) { alert('Please attach the invoice PDF or image.'); return; }
    const fd = new FormData();
    Object.entries(upForm).forEach(([k, v]) => fd.append(k, String(v ?? '')));
    fd.append('file', upFile);
    const res = await fetch('/api/portal/invoices/upload', { method: 'POST', body: fd });
    if (res.ok) { setUploadOpen(false); setUpFile(null); load(); }
    else { const d = await res.json(); alert(d.error || 'Upload failed'); }
  }

  async function changeStatus(id, payment_status) {
    await fetch(`/api/portal/invoices/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_status }),
    });
    load();
  }

  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  useEffect(() => {
    fetch('/api/portal/auth/me')
      .then((r) => r.json())
      .then((d) => setIsSuperAdmin(d?.user?.role === 'super_admin'))
      .catch(() => {});
  }, []);

  async function removeInvoice(inv) {
    if (!confirm(`Delete invoice ${inv.invoice_number} (${inv.issued_to_name})?`)) return;
    const res = await fetch(`/api/portal/invoices/${inv.id}`, { method: 'DELETE' });
    if (res.ok) load();
    else { const d = await res.json(); alert(d.error || 'Failed to delete invoice'); }
  }

  const input = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Invoice Management</h1>
          <p className="mt-1 text-sm text-slate-500">Create Service Invoices or Itemised Student Commission Billing PDFs, or upload external invoices.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm" value={brand} onChange={(e) => setBrand(e.target.value)}>
            <option value="all">All Brands</option>
            {PORTAL_BRANDS.map((b) => <option key={b.value} value={b.value}>{b.value}</option>)}
          </select>
          <a href="/api/portal/reports?type=invoices" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700"><Download className="h-4 w-4" /> CSV</a>
          <button onClick={() => setUploadOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-[#0052FF] bg-[#0052FF]/8 px-3.5 py-2 text-sm font-semibold text-[#0052FF] cursor-pointer"><Upload className="h-4 w-4" /> Upload Invoice</button>
          <button onClick={() => setCreateOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#071022] px-4 py-2 text-sm font-semibold text-white cursor-pointer"><Plus className="h-4 w-4" /> Create Invoice</button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Invoice #</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Bill To / From</th>
              <th className="px-4 py-3">Brand</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Total (INR)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.length ? invoices.map((inv) => (
              <tr key={inv.id}>
                <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0052FF]">{inv.invoice_number}</td>
                <td className="px-4 py-3"><Badge tone={inv.invoice_type?.includes('Itemised') ? 'violet' : 'blue'}>{inv.invoice_type || inv.source_type}</Badge></td>
                <td className="px-4 py-3 text-xs"><div className="font-semibold text-[#0B1224]">{inv.issued_to_name}</div><div className="text-slate-500">From: {inv.issued_by_name}</div></td>
                <td className="px-4 py-3 text-xs">{inv.assigned_brand}</td>
                <td className="px-4 py-3 text-xs text-slate-500">{formatDate(inv.invoice_date)}</td>
                <td className="px-4 py-3 font-bold text-[#0B1224]">₹{Number(inv.total_amount).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3">
                  <select className="rounded-lg border border-slate-200 px-2 py-1 text-xs" value={inv.payment_status} onChange={(e) => changeStatus(inv.id, e.target.value)}>
                    {INVOICE_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <a href={`/api/portal/invoices/${inv.id}/pdf`} className="inline-flex items-center gap-1 rounded-lg bg-[#071022] px-3 py-1.5 text-xs font-semibold text-white"><Download className="h-3.5 w-3.5" /> {inv.source_type === 'uploaded' ? 'File' : 'PDF'}</a>
                    {isSuperAdmin && (
                      <button type="button" onClick={() => removeInvoice(inv)} title="Delete invoice" className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">No invoices recorded yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create Invoice Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Invoice" subtitle="Choose between Service Invoice or Itemised Student Commission Billing" maxWidth="max-w-5xl">
        <form onSubmit={submitGenerated} className="space-y-5">
          {/* Invoice Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <div className="inline-flex rounded-xl bg-white p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setGenForm((p) => ({ ...p, invoice_mode: 'service' }))}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${genForm.invoice_mode === 'service' ? 'bg-[#071022] text-white' : 'text-slate-600'}`}
              >
                Service Invoice
              </button>
              <button
                type="button"
                onClick={() => setGenForm((p) => ({ ...p, invoice_mode: 'itemised' }))}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${genForm.invoice_mode === 'itemised' ? 'bg-[#0052FF] text-white' : 'text-slate-600'}`}
              >
                Itemised Billing (Student / Lead)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={genForm.gst_applicable}
                  onChange={(e) => setGenForm((p) => ({ ...p, gst_applicable: e.target.checked }))}
                />
                GST Applicable
              </label>
              {genForm.gst_applicable && (
                <select className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium" value={genForm.tax_type} onChange={(e) => setGenForm((p) => ({ ...p, tax_type: e.target.value }))}>
                  <option value="cgst_sgst">CGST + SGST (Intra-State)</option>
                  <option value="igst">IGST (Inter-State)</option>
                </select>
              )}
            </div>
          </div>

          {/* Header & Bill To */}
          <div className="grid gap-3 sm:grid-cols-4">
            <div><label className="block text-xs font-semibold mb-1">Invoice # (auto if blank)</label><input className={input} value={genForm.invoice_number} onChange={(e) => setGenForm((p) => ({ ...p, invoice_number: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Operating Brand</label><select className={input} value={genForm.assigned_brand} onChange={(e) => setGenForm((p) => ({ ...p, assigned_brand: e.target.value }))}>{PORTAL_BRANDS.map((b) => <option key={b.value}>{b.value}</option>)}</select></div>
            <div><label className="block text-xs font-semibold mb-1">Invoice Date</label><input type="date" className={input} value={genForm.invoice_date} onChange={(e) => setGenForm((p) => ({ ...p, invoice_date: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Due Date</label><input type="date" className={input} value={genForm.due_date} onChange={(e) => setGenForm((p) => ({ ...p, due_date: e.target.value }))} /></div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className="block text-xs font-semibold mb-1">Bill To (Client / University) *</label><input required className={input} value={genForm.issued_to_name} onChange={(e) => setGenForm((p) => ({ ...p, issued_to_name: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Bill To GSTIN</label><input className={input} value={genForm.issued_to_gstin} onChange={(e) => setGenForm((p) => ({ ...p, issued_to_gstin: e.target.value }))} placeholder="Optional" /></div>
            <div><label className="block text-xs font-semibold mb-1">Bill To PAN Number</label><input className={`${input} uppercase`} value={genForm.issued_to_pan} onChange={(e) => setGenForm((p) => ({ ...p, issued_to_pan: e.target.value.toUpperCase() }))} placeholder="ABCDE1234F" /></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="sm:col-span-2"><label className="block text-xs font-semibold mb-1">Bill To Address</label><input className={input} value={genForm.issued_to_address} onChange={(e) => setGenForm((p) => ({ ...p, issued_to_address: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Place of Supply *</label><input required className={input} value={genForm.place_of_supply} onChange={(e) => setGenForm((p) => ({ ...p, place_of_supply: e.target.value }))} placeholder="e.g., Uttar Pradesh (09)" /></div>
            <div><label className="block text-xs font-semibold mb-1">Our GSTIN (Issued By)</label><input className={input} value={genForm.issued_by_gstin} onChange={(e) => setGenForm((p) => ({ ...p, issued_by_gstin: e.target.value }))} placeholder="Optional" /></div>
          </div>

          {/* Line Items */}
          {genForm.invoice_mode === 'itemised' ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#0052FF]">
                  Itemised Student Commission Rows (PDF renders in Landscape A4)
                </div>
                <div className="inline-flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-600">Ref Column Label:</span>
                  <select
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium"
                    value={genForm.ref_label}
                    onChange={(e) => setGenForm((p) => ({ ...p, ref_label: e.target.value }))}
                  >
                    <option value="Lead ID">Lead ID</option>
                    <option value="Application No.">Application No.</option>
                  </select>
                </div>
              </div>
              {genForm.itemised_items.map((it, idx) => {
                const baseAmt = (Number(it.base_commissionable || 0) * Number(it.commission_percent || 0)) / 100;
                const gstAmt = genForm.gst_applicable ? (baseAmt * Number(it.gst_rate || 0)) / 100 : 0;
                const lineTotal = baseAmt + gstAmt;
                return (
                  <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                    <div className="grid gap-2 sm:grid-cols-5">
                      <div><label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Student Name *</label><input required className={input} value={it.student_name} onChange={(e) => { const n = [...genForm.itemised_items]; n[idx].student_name = e.target.value; setGenForm((p) => ({ ...p, itemised_items: n })); }} /></div>
                      <div><label className="block text-[10px] font-semibold text-slate-600 mb-0.5">{genForm.ref_label}</label><input className={input} placeholder={genForm.ref_label === 'Application No.' ? 'APP-12345' : 'LEAD-12345'} value={it.lead_id} onChange={(e) => { const n = [...genForm.itemised_items]; n[idx].lead_id = e.target.value; setGenForm((p) => ({ ...p, itemised_items: n })); }} /></div>
                      <div><label className="block text-[10px] font-semibold text-slate-600 mb-0.5">University *</label><input required className={input} value={it.university} onChange={(e) => { const n = [...genForm.itemised_items]; n[idx].university = e.target.value; setGenForm((p) => ({ ...p, itemised_items: n })); }} /></div>
                      <div><label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Program *</label><input required className={input} placeholder="e.g., MBA" value={it.program} onChange={(e) => { const n = [...genForm.itemised_items]; n[idx].program = e.target.value; setGenForm((p) => ({ ...p, itemised_items: n })); }} /></div>
                      <div><label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Specialisation (opt.)</label><input className={input} placeholder="e.g., Marketing" value={it.specialisation || ''} onChange={(e) => { const n = [...genForm.itemised_items]; n[idx].specialisation = e.target.value; setGenForm((p) => ({ ...p, itemised_items: n })); }} /></div>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-6 items-end">
                      <div><label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Base Commissionable (₹)</label><input type="number" step="0.01" className={input} value={it.base_commissionable} onChange={(e) => { const n = [...genForm.itemised_items]; n[idx].base_commissionable = e.target.value; setGenForm((p) => ({ ...p, itemised_items: n })); }} /></div>
                      <div><label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Commission %</label><input type="number" step="0.01" className={input} value={it.commission_percent} onChange={(e) => { const n = [...genForm.itemised_items]; n[idx].commission_percent = e.target.value; setGenForm((p) => ({ ...p, itemised_items: n })); }} /></div>
                      <div><label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Base Amount (Auto)</label><div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B1224]">₹{baseAmt.toFixed(2)}</div></div>
                      <div><label className="block text-[10px] font-semibold text-slate-600 mb-0.5">GST %</label><input type="number" disabled={!genForm.gst_applicable} className={input} value={genForm.gst_applicable ? it.gst_rate : 0} onChange={(e) => { const n = [...genForm.itemised_items]; n[idx].gst_rate = e.target.value; setGenForm((p) => ({ ...p, itemised_items: n })); }} /></div>
                      <div><label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Total Incl. GST</label><div className="rounded-xl border border-[#0052FF]/25 bg-[#0052FF]/5 px-3 py-2 text-xs font-bold text-[#0052FF]">₹{lineTotal.toFixed(2)}</div></div>
                      <div className="flex justify-end">
                        {genForm.itemised_items.length > 1 && (
                          <button type="button" onClick={() => setGenForm((p) => ({ ...p, itemised_items: p.itemised_items.filter((_, i) => i !== idx) }))} className="rounded-lg border border-rose-200 p-2 text-rose-600 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <button type="button" onClick={() => setGenForm((p) => ({ ...p, itemised_items: [...p.itemised_items, { ...EMPTY_ITEMISED_ITEM }] }))} className="text-xs font-semibold text-[#0052FF] hover:underline cursor-pointer">+ Add Student Row</button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Service Line Items</div>
              {genForm.service_items.map((it, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-12">
                  <input className={`${input} sm:col-span-6`} placeholder="Service Description" value={it.description} onChange={(e) => { const next = [...genForm.service_items]; next[idx].description = e.target.value; setGenForm((p) => ({ ...p, service_items: next })); }} />
                  <input type="number" className={`${input} sm:col-span-2`} placeholder="Qty" value={it.quantity} onChange={(e) => { const next = [...genForm.service_items]; next[idx].quantity = e.target.value; setGenForm((p) => ({ ...p, service_items: next })); }} />
                  <input type="number" className={`${input} sm:col-span-2`} placeholder="Rate" value={it.unit_price} onChange={(e) => { const next = [...genForm.service_items]; next[idx].unit_price = e.target.value; setGenForm((p) => ({ ...p, service_items: next })); }} />
                  <input type="number" disabled={!genForm.gst_applicable} className={`${input} sm:col-span-2`} placeholder="GST %" value={genForm.gst_applicable ? it.gst_rate : 0} onChange={(e) => { const next = [...genForm.service_items]; next[idx].gst_rate = e.target.value; setGenForm((p) => ({ ...p, service_items: next })); }} />
                </div>
              ))}
              <button type="button" onClick={() => setGenForm((p) => ({ ...p, service_items: [...p.service_items, { ...EMPTY_SERVICE_ITEM, description: '', unit_price: 0 }] }))} className="text-xs font-semibold text-[#0052FF] hover:underline cursor-pointer">+ Add Line Item</button>
            </div>
          )}

          {/* Live Summary */}
          <div className="rounded-xl bg-[#0B1224] text-white p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap gap-5">
              <div><span className="text-slate-400">Base / Taxable:</span> <strong>₹{totals.base.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>
              {totals.cgst > 0 && <div><span className="text-slate-400">CGST:</span> <strong>₹{totals.cgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>}
              {totals.sgst > 0 && <div><span className="text-slate-400">SGST:</span> <strong>₹{totals.sgst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>}
              {totals.igst > 0 && <div><span className="text-slate-400">IGST:</span> <strong>₹{totals.igst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></div>}
            </div>
            <div className="text-base font-extrabold">Total Incl. GST: ₹{totals.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
          </div>

          {/* Bank Details (Save Permanently) + Authorized Signature */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
              <div className="text-xs font-bold text-[#0B1224]">Bank Account Details</div>
              <textarea
                rows={3}
                className={input}
                placeholder={'Bank Name: HDFC Bank\nA/C Name: Growhys Innovations Private Limited\nA/C No: XXXXXXXXXX | IFSC: HDFC000XXXX'}
                value={genForm.bank_details}
                onChange={(e) => setGenForm((p) => ({ ...p, bank_details: e.target.value }))}
              />
              <input className={input} placeholder="UPI ID (optional)" value={genForm.upi_info} onChange={(e) => setGenForm((p) => ({ ...p, upi_info: e.target.value }))} />
              <label className="flex items-center gap-2 text-[11px] font-medium text-slate-600 cursor-pointer">
                <input type="checkbox" checked={genForm.save_bank_default} onChange={(e) => setGenForm((p) => ({ ...p, save_bank_default: e.target.checked }))} />
                Save bank details &amp; GSTIN for all future invoices
              </label>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-[#0B1224]">Authorized Signatory Signature</div>
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#071022] px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer">
                  {uploadingSig ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
                  {genForm.signature_url ? 'Change Sign' : 'Upload Sign'}
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => handleSignatureUpload(e.target.files?.[0])} />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input className={input} placeholder="Signatory Name" value={genForm.signatory_name} onChange={(e) => setGenForm((p) => ({ ...p, signatory_name: e.target.value }))} />
                <input className={input} placeholder="Designation" value={genForm.signatory_designation} onChange={(e) => setGenForm((p) => ({ ...p, signatory_designation: e.target.value }))} />
              </div>
              {genForm.signature_url && (
                <div className="flex items-center gap-3">
                  <div className="h-11 w-32 rounded-lg border border-slate-200 bg-white p-1 flex items-center justify-center">
                    <img src={genForm.signature_url} alt="Signature" className="h-full w-auto max-w-full object-contain" />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Attached
                  </span>
                </div>
              )}
              <label className="flex items-center gap-2 text-[11px] font-medium text-slate-600 cursor-pointer">
                <input type="checkbox" checked={genForm.save_signature_default} onChange={(e) => setGenForm((p) => ({ ...p, save_signature_default: e.target.checked }))} />
                Save signature as default for future invoices &amp; letters
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#071022] px-6 py-2.5 text-sm font-semibold text-white cursor-pointer">Generate Invoice PDF</button>
          </div>
        </form>
      </Modal>

      {/* Manual Upload Modal */}
      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload External Invoice">
        <form onSubmit={submitUpload} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="block text-xs font-semibold mb-1">Invoice Number *</label><input required className={input} value={upForm.invoice_number} onChange={(e) => setUpForm((p) => ({ ...p, invoice_number: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Brand</label><select className={input} value={upForm.assigned_brand} onChange={(e) => setUpForm((p) => ({ ...p, assigned_brand: e.target.value }))}>{PORTAL_BRANDS.map((b) => <option key={b.value}>{b.value}</option>)}</select></div>
            <div><label className="block text-xs font-semibold mb-1">Issued By (Vendor) *</label><input required className={input} value={upForm.issued_by_name} onChange={(e) => setUpForm((p) => ({ ...p, issued_by_name: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Invoice Date *</label><input type="date" required className={input} value={upForm.invoice_date} onChange={(e) => setUpForm((p) => ({ ...p, invoice_date: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Total Amount (INR) *</label><input type="number" required className={input} value={upForm.total_amount} onChange={(e) => setUpForm((p) => ({ ...p, total_amount: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">GST Amount (optional)</label><input type="number" className={input} value={upForm.gst_amount} onChange={(e) => setUpForm((p) => ({ ...p, gst_amount: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">Category</label><select className={input} value={upForm.invoice_category} onChange={(e) => setUpForm((p) => ({ ...p, invoice_category: e.target.value }))}>{INVOICE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
            <div><label className="block text-xs font-semibold mb-1">Payment Status</label><select className={input} value={upForm.payment_status} onChange={(e) => setUpForm((p) => ({ ...p, payment_status: e.target.value }))}>{INVOICE_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Attach Invoice PDF / Image *</label>
            <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={(e) => setUpFile(e.target.files?.[0] || null)} className="w-full text-xs" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setUploadOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#0052FF] px-5 py-2 text-sm font-semibold text-white cursor-pointer">Upload to Register</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
