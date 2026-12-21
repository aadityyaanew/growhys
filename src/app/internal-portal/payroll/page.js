'use client';

import { useEffect, useState } from 'react';
import { Plus, Download, CheckCircle2, Trash2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { PAYROLL_STATUSES } from '@/lib/portal/constants';

const MONTHS = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

function makeInitialForm(ym) {
  const [yr, mo] = String(ym || new Date().toISOString().slice(0, 7)).split('-');
  return {
    employee_id: '',
    pay_year: yr || String(new Date().getFullYear()),
    pay_month: mo || '01',
    working_days: 30,
    present_days: '',
    paid_leaves: 0,
    unpaid_leaves: 0,
    basic_salary: 0,
    hra: 0,
    special_allowance: 0,
    other_allowances: 0, // TA
    pf_deduction: 0,
    esi_deduction: 0,
    professional_tax: 0,
    tds_deduction: 0,
    incentives: 0,
    other_earnings: 0, // Variable component earned
    bonus: 0,
    adjustment_remarks: '',
  };
}

export default function PayrollPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(() => makeInitialForm(new Date().toISOString().slice(0, 7)));
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    fetch('/api/portal/auth/me')
      .then((r) => r.json())
      .then((d) => setIsSuperAdmin(d?.user?.role === 'super_admin'))
      .catch(() => {});
  }, []);

  async function removePayslip(r) {
    if (!confirm(`Delete payslip ${r.payslip_number} for ${r.full_name} (${r.salary_month})?`)) return;
    const res = await fetch(`/api/portal/payroll/${r.id}`, { method: 'DELETE' });
    if (res.ok) load(month);
    else { const d = await res.json(); alert(d.error || 'Failed to delete payslip'); }
  }

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 7 }, (_, i) => String(currentYear - 3 + i));

  async function load(targetMonth = month) {
    const [pRes, eRes] = await Promise.all([
      fetch(`/api/portal/payroll?month=${targetMonth}`).then((r) => r.json()),
      fetch('/api/portal/employees').then((r) => r.json()),
    ]);
    setRecords(pRes.records || []);
    setEmployees(eRes.employees || []);
  }
  useEffect(() => { load(month); }, [month]);

  function openGenerateModal() {
    setForm(makeInitialForm(month));
    setOpen(true);
  }

  function handleEmployeeSelect(empId) {
    const emp = employees.find((e) => String(e.id) === String(empId));
    if (!emp) {
      setForm((p) => ({ ...p, employee_id: empId }));
      return;
    }
    setForm((p) => ({
      ...p,
      employee_id: empId,
      basic_salary: Number(emp.basic_salary || 0),
      hra: Number(emp.hra || 0),
      special_allowance: Number(emp.special_allowance || 0),
      other_allowances: Number(emp.other_allowances || 0),
      pf_deduction: Number(emp.pf_deduction || 0),
      esi_deduction: Number(emp.esi_deduction || 0),
      professional_tax: Number(emp.professional_tax || 0),
      tds_deduction: Number(emp.tds_deduction || 0),
      incentives: Number(emp.incentives || 0),
      other_earnings: 0,
      bonus: 0,
    }));
  }

  async function generate(e) {
    e.preventDefault();
    const targetMonth = `${form.pay_year}-${form.pay_month}`;
    const res = await fetch('/api/portal/payroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        employee_id: form.employee_id,
        salary_month: targetMonth,
        working_days: Number(form.working_days || 30),
        ...(form.present_days !== '' ? { present_days: Number(form.present_days) } : {}),
        paid_leaves: Number(form.paid_leaves || 0),
        unpaid_leaves: Number(form.unpaid_leaves || 0),
        basic_salary: Number(form.basic_salary || 0),
        hra: Number(form.hra || 0),
        special_allowance: Number(form.special_allowance || 0),
        other_allowances: Number(form.other_allowances || 0),
        pf_deduction: Number(form.pf_deduction || 0),
        esi_deduction: Number(form.esi_deduction || 0),
        professional_tax: Number(form.professional_tax || 0),
        tds_deduction: Number(form.tds_deduction || 0),
        incentives: Number(form.incentives || 0),
        other_earnings: Number(form.other_earnings || 0),
        bonus: Number(form.bonus || 0),
        adjustment_remarks: form.adjustment_remarks,
      }),
    });
    if (res.ok) {
      setOpen(false);
      if (targetMonth !== month) setMonth(targetMonth);
      else load(targetMonth);
    } else {
      const d = await res.json();
      alert(d.error || 'Failed');
    }
  }

  async function updateStatus(id, status) {
    const res = await fetch(`/api/portal/payroll/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approval_status: status }),
    });
    if (res.ok) load(month);
    else { const d = await res.json(); alert(d.error || 'Not permitted'); }
  }

  const input = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  const grossPreview =
    Number(form.basic_salary || 0) +
    Number(form.hra || 0) +
    Number(form.special_allowance || 0) +
    Number(form.other_allowances || 0) +
    Number(form.incentives || 0) +
    Number(form.other_earnings || 0) +
    Number(form.bonus || 0);
  const workingDaysNum = Math.max(1, Number(form.working_days || 30));
  const unpaidLeavesNum = Math.max(0, Number(form.unpaid_leaves || 0));
  const paidLeavesNum = Math.max(0, Number(form.paid_leaves || 0));
  const presentDaysNum =
    form.present_days !== ''
      ? Math.max(0, Number(form.present_days))
      : Math.max(0, workingDaysNum - unpaidLeavesNum - paidLeavesNum);
  const payableDaysNum = Math.max(0, Math.min(workingDaysNum, presentDaysNum + paidLeavesNum));
  const unpaidLeaveDedPreview = Number(((grossPreview / workingDaysNum) * unpaidLeavesNum).toFixed(2));
  const dedPreview =
    Number(form.pf_deduction || 0) +
    Number(form.esi_deduction || 0) +
    Number(form.professional_tax || 0) +
    Number(form.tds_deduction || 0) +
    unpaidLeaveDedPreview;
  const netPreview = Math.max(0, Number((grossPreview - dedPreview).toFixed(2)));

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
          <button onClick={openGenerateModal} className="inline-flex items-center gap-2 rounded-xl bg-[#071022] px-4 py-2 text-sm font-semibold text-white cursor-pointer"><Plus className="h-4 w-4" /> Generate Payslip</button>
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
              <th className="px-4 py-3 text-right">Actions</th>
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
                  <div className="inline-flex items-center gap-1.5">
                    <a href={`/api/portal/payroll/${r.id}/pdf`} className="inline-flex items-center gap-1 rounded-lg bg-[#071022] px-3 py-1.5 text-xs font-semibold text-white"><Download className="h-3.5 w-3.5" /> PDF</a>
                    {isSuperAdmin && (
                      <button type="button" onClick={() => removePayslip(r)} title="Delete payslip" className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                    )}
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">No payslips generated for {month}.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Generate Payslip" maxWidth="max-w-3xl">
        <form onSubmit={generate} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold mb-1">Employee *</label>
              <select required className={input} value={form.employee_id} onChange={(e) => handleEmployeeSelect(e.target.value)}>
                <option value="">Select Employee</option>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.employee_code} — {e.full_name} (₹{Number(e.net_salary).toLocaleString('en-IN')})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Month *</label>
              <select className={input} value={form.pay_month} onChange={(e) => setForm((p) => ({ ...p, pay_month: e.target.value }))}>
                {MONTHS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Year *</label>
              <select className={input} value={form.pay_year} onChange={(e) => setForm((p) => ({ ...p, pay_year: e.target.value }))}>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Working Days in Month</label>
              <input type="number" min="1" max="31" className={input} value={form.working_days} onChange={(e) => setForm((p) => ({ ...p, working_days: e.target.value }))} />
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-violet-700 mb-2">Attendance Summary (Days)</div>
            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Present Days</label>
                <input
                  type="number"
                  min="0"
                  max="31"
                  step="0.5"
                  placeholder={String(presentDaysNum)}
                  className={input}
                  value={form.present_days}
                  onChange={(e) => setForm((p) => ({ ...p, present_days: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Absent / Unpaid Leave</label>
                <input
                  type="number"
                  min="0"
                  max="31"
                  step="0.5"
                  className={input}
                  value={form.unpaid_leaves}
                  onChange={(e) => setForm((p) => ({ ...p, unpaid_leaves: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Paid Leave Taken</label>
                <input
                  type="number"
                  min="0"
                  max="31"
                  step="0.5"
                  className={input}
                  value={form.paid_leaves}
                  onChange={(e) => setForm((p) => ({ ...p, paid_leaves: e.target.value }))}
                />
              </div>
              <div className="flex flex-col justify-end">
                <div className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-2 text-xs">
                  <span className="text-violet-700">Payable Days: </span>
                  <strong className="text-[#0B1224]">{payableDaysNum}/{workingDaysNum}</strong>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#0052FF] mb-2">Salary Components (Monthly INR)</div>
            <div className="grid gap-3 sm:grid-cols-4">
              <div><label className="block text-xs font-semibold mb-1">Basic</label><input type="number" min="0" className={input} value={form.basic_salary} onChange={(e) => setForm((p) => ({ ...p, basic_salary: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">HRA</label><input type="number" min="0" className={input} value={form.hra} onChange={(e) => setForm((p) => ({ ...p, hra: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Special Allowance</label><input type="number" min="0" className={input} value={form.special_allowance} onChange={(e) => setForm((p) => ({ ...p, special_allowance: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Travel / Conveyance Allowance (TA)</label><input type="number" min="0" className={input} value={form.other_allowances} onChange={(e) => setForm((p) => ({ ...p, other_allowances: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">PF Deduction</label><input type="number" min="0" className={input} value={form.pf_deduction} onChange={(e) => setForm((p) => ({ ...p, pf_deduction: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">ESI Deduction</label><input type="number" min="0" className={input} value={form.esi_deduction} onChange={(e) => setForm((p) => ({ ...p, esi_deduction: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Prof. Tax</label><input type="number" min="0" className={input} value={form.professional_tax} onChange={(e) => setForm((p) => ({ ...p, professional_tax: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">TDS</label><input type="number" min="0" className={input} value={form.tds_deduction} onChange={(e) => setForm((p) => ({ ...p, tds_deduction: e.target.value }))} /></div>
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">Earned This Month (Optional)</div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div><label className="block text-xs font-semibold mb-1">Incentives Earned (INR)</label><input type="number" min="0" className={input} value={form.incentives} onChange={(e) => setForm((p) => ({ ...p, incentives: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">Variable Component Earned (INR)</label><input type="number" min="0" className={input} value={form.other_earnings} onChange={(e) => setForm((p) => ({ ...p, other_earnings: e.target.value }))} /></div>
              <div><label className="block text-xs font-semibold mb-1">One-Time Bonus (INR)</label><input type="number" min="0" className={input} value={form.bonus} onChange={(e) => setForm((p) => ({ ...p, bonus: e.target.value }))} /></div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
            <span>Gross Earnings: <strong className="text-[#0B1224]">₹{grossPreview.toLocaleString('en-IN')}</strong></span>
            <span>Total Deductions: <strong className="text-rose-600">₹{dedPreview.toLocaleString('en-IN')}</strong>{unpaidLeaveDedPreview > 0 ? ` (incl. ₹${unpaidLeaveDedPreview.toLocaleString('en-IN')} LOP)` : ''}</span>
            <span>Est. Net Payable: <strong className="text-emerald-700">₹{netPreview.toLocaleString('en-IN')}</strong></span>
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
