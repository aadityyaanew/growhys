'use client';

import { useEffect, useState } from 'react';
import { Plus, Download, CheckCircle2 } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { PAYROLL_STATUSES } from '@/lib/portal/constants';

export default function PayrollPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ employee_id: '', salary_month: month, working_days: 30, bonus: 0, adjustment_remarks: '' });

  async function load() {
    const [pRes, eRes] = await Promise.all([
      fetch(`/api/portal/payroll?month=${month}`).then((r) => r.json()),
      fetch('/api/portal/employees').then((r) => r.json()),
    ]);
    setRecords(pRes.records || []);
    setEmployees(eRes.employees || []);
  }
  useEffect(() => { load(); }, [month]);

  async function generate(e) {
    e.preventDefault();
    const res = await fetch('/api/portal/payroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, salary_month: month }),
    });
    if (res.ok) { setOpen(false); load(); }
    else { const d = await res.json(); alert(d.error || 'Failed'); }
  }

  async function updateStatus(id, status) {
    const res = await fetch(`/api/portal/payroll/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approval_status: status }),
    });
    if (res.ok) load();
    else { const d = await res.json(); alert(d.error || 'Not permitted'); }
  }

  const input = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Payroll &amp; Payslips</h1>
          <p className="mt-1 text-sm text-slate-500">Attendance-linked monthly payroll with Draft → Review → Approved → Issued controls.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="month" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm" value={month} onChange={(e) => setMonth(e.target.value)} />
          <a href="/api/portal/reports?type=payroll" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"><Download className="h-4 w-4" /> CSV</a>
          <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#071022] px-4 py-2 text-sm font-semibold text-white cursor-pointer"><Plus className="h-4 w-4" /> Generate Payslip</button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Payslip #</th>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Brand</th>
              <th className="px-4 py-3">Days</th>
              <th className="px-4 py-3">Gross / Ded</th>
              <th className="px-4 py-3">Net Salary</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.length ? records.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-mono text-xs text-[#0052FF]">{r.payslip_number}</td>
                <td className="px-4 py-3"><div className="font-semibold text-[#0B1224]">{r.full_name}</div><div className="text-xs text-slate-500">{r.employee_code}</div></td>
                <td className="px-4 py-3 text-xs">{r.assigned_brand}</td>
                <td className="px-4 py-3 text-xs">{r.payable_days}/{r.working_days}</td>
                <td className="px-4 py-3 text-xs">₹{Number(r.gross_earnings).toLocaleString('en-IN')} / <span className="text-rose-600">₹{Number(r.total_deductions).toLocaleString('en-IN')}</span></td>
                <td className="px-4 py-3 font-bold text-[#0B1224]">₹{Number(r.net_salary).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3">
                  <select className="rounded-lg border border-slate-200 px-2 py-1 text-xs" value={r.approval_status} onChange={(e) => updateStatus(r.id, e.target.value)}>
                    {PAYROLL_STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <a href={`/api/portal/payroll/${r.id}/pdf`} className="inline-flex items-center gap-1 rounded-lg bg-[#071022] px-3 py-1.5 text-xs font-semibold text-white"><Download className="h-3.5 w-3.5" /> PDF</a>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">No payslips generated for {month}.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={`Generate Payslip (${month})`}>
        <form onSubmit={generate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Employee *</label>
            <select required className={input} value={form.employee_id} onChange={(e) => setForm((p) => ({ ...p, employee_id: e.target.value }))}>
              <option value="">Select Employee</option>
              {employees.map((e) => <option key={e.id} value={e.id}>{e.employee_code} — {e.full_name} (₹{Number(e.net_salary).toLocaleString('en-IN')})</option>)}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="block text-xs font-semibold mb-1">Working Days in Month</label><input type="number" className={input} value={form.working_days} onChange={(e) => setForm((p) => ({ ...p, working_days: e.target.value }))} /></div>
            <div><label className="block text-xs font-semibold mb-1">One-Time Bonus (INR)</label><input type="number" className={input} value={form.bonus} onChange={(e) => setForm((p) => ({ ...p, bonus: e.target.value }))} /></div>
          </div>
          <div><label className="block text-xs font-semibold mb-1">Adjustment Remarks</label><textarea rows={2} className={input} value={form.adjustment_remarks} onChange={(e) => setForm((p) => ({ ...p, adjustment_remarks: e.target.value }))} /></div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#071022] px-5 py-2 text-sm font-semibold text-white cursor-pointer"><CheckCircle2 className="h-4 w-4" /> Compute &amp; Save</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
