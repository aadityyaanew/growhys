'use client';

import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Save, Download } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { PORTAL_BRANDS, EMPLOYMENT_TYPES, EMPLOYMENT_STATUSES, WORK_MODES } from '@/lib/portal/constants';
import { formatDate } from '@/lib/utils';

const EMPTY = {
  full_name: '', parent_name: '', date_of_birth: '', gender: '',
  personal_email: '', official_email: '', mobile: '', emergency_contact: '',
  current_address: '', permanent_address: '',
  assigned_brand: 'Growhys Innovations',
  office_location: 'Noida, Sector 75, Uttar Pradesh',
  department: '', job_position: '', designation: '',
  employment_type: 'Full Time', reporting_manager: '',
  date_of_joining: new Date().toISOString().slice(0, 10),
  probation_period: '3 Months', employment_status: 'Active', work_mode: 'Office',
  monthly_gross: 0, basic_salary: 0, hra: 0, special_allowance: 0,
  other_allowances: 0, incentives: 0, pf_deduction: 0, esi_deduction: 0,
  professional_tax: 0, tds_deduction: 0, other_deductions: 0,
  payment_mode: 'Bank Transfer', bank_account_no: '', bank_ifsc: '', pan_number: '',
};

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [brand, setBrand] = useState('all');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  async function load() {
    const qs = new URLSearchParams();
    if (brand !== 'all') qs.set('brand', brand);
    if (q.trim()) qs.set('q', q.trim());
    const res = await fetch(`/api/portal/employees?${qs.toString()}`);
    const data = await res.json();
    setEmployees(data.employees || []);
  }

  useEffect(() => { load(); }, [brand]);

  async function save(e) {
    e.preventDefault();
    const url = editing.id ? `/api/portal/employees/${editing.id}` : '/api/portal/employees';
    const res = await fetch(url, {
      method: editing.id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    if (res.ok) { setOpen(false); load(); }
    else { const d = await res.json(); alert(d.error || 'Failed to save'); }
  }

  const input = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Employee Directory</h1>
          <p className="mt-1 text-sm text-slate-500">Centralized records across Growhys Innovations (Legal Employer), Hyskilled, and Compare Degree.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/portal/reports?type=employees" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Download className="h-4 w-4" /> Export CSV
          </a>
          <button onClick={() => { setEditing({ ...EMPTY }); setOpen(true); }} className="inline-flex items-center gap-2 rounded-xl bg-[#071022] px-4 py-2 text-sm font-semibold text-white cursor-pointer">
            <Plus className="h-4 w-4" /> Add Employee
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input className={`${input} pl-9 w-64`} placeholder="Search name, ID, role..." value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        </div>
        <select className={`${input} w-56`} value={brand} onChange={(e) => setBrand(e.target.value)}>
          <option value="all">All Brands</option>
          {PORTAL_BRANDS.map((b) => <option key={b.value} value={b.value}>{b.value}</option>)}
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Emp ID</th>
              <th className="px-4 py-3">Employee</th>
              <th className="px-4 py-3">Brand</th>
              <th className="px-4 py-3">Dept / Designation</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Net Salary</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {employees.length ? employees.map((emp) => (
              <tr key={emp.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0052FF]">{emp.employee_code}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-[#0B1224]">{emp.full_name}</div>
                  <div className="text-xs text-slate-500">{emp.official_email || emp.mobile}</div>
                </td>
                <td className="px-4 py-3"><Badge tone={emp.assigned_brand === 'Hyskilled' ? 'red' : emp.assigned_brand === 'Compare Degree' ? 'amber' : 'blue'}>{emp.assigned_brand}</Badge></td>
                <td className="px-4 py-3 text-xs">
                  <div className="font-medium text-slate-800">{emp.designation}</div>
                  <div className="text-slate-500">{emp.department}</div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">{formatDate(emp.date_of_joining)}</td>
                <td className="px-4 py-3 font-semibold text-[#0B1224]">₹{Number(emp.net_salary || 0).toLocaleString('en-IN')}</td>
                <td className="px-4 py-3"><Badge tone={emp.employment_status === 'Active' ? 'emerald' : 'neutral'}>{emp.employment_status}</Badge></td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => { setEditing({ ...emp, date_of_joining: String(emp.date_of_joining || '').slice(0, 10) }); setOpen(true); }} className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer"><Pencil className="h-3.5 w-3.5" /></button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-400">No employees found. Click “Add Employee” to onboard.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing?.id ? `Edit ${editing.employee_code}` : 'Add New Employee'} maxWidth="max-w-3xl">
        {editing && (
          <form onSubmit={save} className="space-y-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#0052FF] mb-2">Personal &amp; Contact Details</div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div><label className="block text-xs font-semibold mb-1">Full Name *</label><input required className={input} value={editing.full_name} onChange={(e) => setEditing((p) => ({ ...p, full_name: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">Mobile *</label><input required className={input} value={editing.mobile} onChange={(e) => setEditing((p) => ({ ...p, mobile: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">Official Email</label><input type="email" className={input} value={editing.official_email || ''} onChange={(e) => setEditing((p) => ({ ...p, official_email: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">Personal Email</label><input type="email" className={input} value={editing.personal_email || ''} onChange={(e) => setEditing((p) => ({ ...p, personal_email: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">Father/Mother Name</label><input className={input} value={editing.parent_name || ''} onChange={(e) => setEditing((p) => ({ ...p, parent_name: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">Date of Birth</label><input type="date" className={input} value={editing.date_of_birth || ''} onChange={(e) => setEditing((p) => ({ ...p, date_of_birth: e.target.value }))} /></div>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#0052FF] mb-2">Employment &amp; Brand Assignment (Legal Employer: Growhys Innovations Pvt. Ltd.)</div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div><label className="block text-xs font-semibold mb-1">Assigned Brand *</label><select className={input} value={editing.assigned_brand} onChange={(e) => setEditing((p) => ({ ...p, assigned_brand: e.target.value }))}>{PORTAL_BRANDS.map((b) => <option key={b.value} value={b.value}>{b.value}</option>)}</select></div>
                <div><label className="block text-xs font-semibold mb-1">Department *</label><input required className={input} value={editing.department} onChange={(e) => setEditing((p) => ({ ...p, department: e.target.value }))} placeholder="e.g., Sales / Tech / HR" /></div>
                <div><label className="block text-xs font-semibold mb-1">Designation *</label><input required className={input} value={editing.designation} onChange={(e) => setEditing((p) => ({ ...p, designation: e.target.value }))} placeholder="e.g., Senior Counselor" /></div>
                <div><label className="block text-xs font-semibold mb-1">Employment Type</label><select className={input} value={editing.employment_type} onChange={(e) => setEditing((p) => ({ ...p, employment_type: e.target.value }))}>{EMPLOYMENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
                <div><label className="block text-xs font-semibold mb-1">Status</label><select className={input} value={editing.employment_status} onChange={(e) => setEditing((p) => ({ ...p, employment_status: e.target.value }))}>{EMPLOYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
                <div><label className="block text-xs font-semibold mb-1">Work Mode</label><select className={input} value={editing.work_mode} onChange={(e) => setEditing((p) => ({ ...p, work_mode: e.target.value }))}>{WORK_MODES.map((m) => <option key={m}>{m}</option>)}</select></div>
                <div><label className="block text-xs font-semibold mb-1">Date of Joining *</label><input required type="date" className={input} value={editing.date_of_joining || ''} onChange={(e) => setEditing((p) => ({ ...p, date_of_joining: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">Reporting Manager</label><input className={input} value={editing.reporting_manager || ''} onChange={(e) => setEditing((p) => ({ ...p, reporting_manager: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">Office Location</label><input className={input} value={editing.office_location || ''} onChange={(e) => setEditing((p) => ({ ...p, office_location: e.target.value }))} /></div>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#0052FF] mb-2">Salary Structure (Monthly INR)</div>
              <div className="grid gap-3 sm:grid-cols-4">
                <div><label className="block text-xs font-semibold mb-1">Basic</label><input type="number" className={input} value={editing.basic_salary} onChange={(e) => setEditing((p) => ({ ...p, basic_salary: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">HRA</label><input type="number" className={input} value={editing.hra} onChange={(e) => setEditing((p) => ({ ...p, hra: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">Special Allowance</label><input type="number" className={input} value={editing.special_allowance} onChange={(e) => setEditing((p) => ({ ...p, special_allowance: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">Incentives</label><input type="number" className={input} value={editing.incentives} onChange={(e) => setEditing((p) => ({ ...p, incentives: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">PF Deduction</label><input type="number" className={input} value={editing.pf_deduction} onChange={(e) => setEditing((p) => ({ ...p, pf_deduction: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">ESI Deduction</label><input type="number" className={input} value={editing.esi_deduction} onChange={(e) => setEditing((p) => ({ ...p, esi_deduction: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">Prof. Tax</label><input type="number" className={input} value={editing.professional_tax} onChange={(e) => setEditing((p) => ({ ...p, professional_tax: e.target.value }))} /></div>
                <div><label className="block text-xs font-semibold mb-1">TDS</label><input type="number" className={input} value={editing.tds_deduction} onChange={(e) => setEditing((p) => ({ ...p, tds_deduction: e.target.value }))} /></div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold cursor-pointer">Cancel</button>
              <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#071022] px-5 py-2 text-sm font-semibold text-white cursor-pointer"><Save className="h-4 w-4" /> Save Employee</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
