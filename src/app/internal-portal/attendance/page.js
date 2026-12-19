'use client';

import { useEffect, useState } from 'react';
import { Save, Download, CheckCircle2 } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { ATTENDANCE_STATUSES } from '@/lib/portal/constants';

export default function AttendancePage() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [draft, setDraft] = useState({ employee_id: '', status: 'Present', check_in: '09:30', check_out: '18:30', remarks: '' });
  const [msg, setMsg] = useState('');

  async function load() {
    const [eRes, aRes] = await Promise.all([
      fetch('/api/portal/employees').then((r) => r.json()),
      fetch(`/api/portal/attendance?date=${date}`).then((r) => r.json()),
    ]);
    setEmployees(eRes.employees || []);
    setRecords(aRes.records || []);
  }

  useEffect(() => { load(); }, [date]);

  async function markOne(e) {
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/portal/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...draft, attendance_date: date }),
    });
    if (res.ok) {
      setMsg('Attendance saved.');
      load();
    }
  }

  async function bulkMarkPresent() {
    if (!employees.length) return;
    const entries = employees.map((emp) => ({
      employee_id: emp.id,
      attendance_date: date,
      check_in: '09:30',
      check_out: '18:30',
      status: 'Present',
      remarks: 'Bulk marked',
    }));
    const res = await fetch('/api/portal/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entries }),
    });
    if (res.ok) {
      setMsg(`Marked ${entries.length} employees Present for ${date}.`);
      load();
    }
  }

  const input = 'rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Employee Attendance</h1>
          <p className="mt-1 text-sm text-slate-500">Mark daily attendance manually or in bulk — linked directly to monthly payroll.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} />
          <button onClick={bulkMarkPresent} className="rounded-xl bg-[#0052FF] px-4 py-2 text-sm font-semibold text-white cursor-pointer">Bulk Mark Present</button>
          <a href="/api/portal/reports?type=attendance" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"><Download className="h-4 w-4" /> Export CSV</a>
        </div>
      </div>

      {msg && <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4" /> {msg}</div>}

      <form onSubmit={markOne} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs grid gap-3 sm:grid-cols-6 items-end">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold mb-1">Employee *</label>
          <select required className={`${input} w-full`} value={draft.employee_id} onChange={(e) => setDraft((p) => ({ ...p, employee_id: e.target.value }))}>
            <option value="">Select Employee</option>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.employee_code} — {e.full_name} ({e.assigned_brand})</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Status</label>
          <select className={`${input} w-full`} value={draft.status} onChange={(e) => setDraft((p) => ({ ...p, status: e.target.value }))}>{ATTENDANCE_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        <div><label className="block text-xs font-semibold mb-1">Check-in</label><input type="time" className={`${input} w-full`} value={draft.check_in} onChange={(e) => setDraft((p) => ({ ...p, check_in: e.target.value }))} /></div>
        <div><label className="block text-xs font-semibold mb-1">Check-out</label><input type="time" className={`${input} w-full`} value={draft.check_out} onChange={(e) => setDraft((p) => ({ ...p, check_out: e.target.value }))} /></div>
        <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#071022] px-4 py-2 text-sm font-semibold text-white cursor-pointer"><Save className="h-4 w-4" /> Save</button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Emp ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Brand</th>
              <th className="px-4 py-3">Check-in / Out</th>
              <th className="px-4 py-3">Hours</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.length ? records.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-mono text-xs">{r.employee_code}</td>
                <td className="px-4 py-3 font-semibold text-[#0B1224]">{r.full_name}</td>
                <td className="px-4 py-3 text-xs">{r.assigned_brand}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{r.check_in || '—'} – {r.check_out || '—'}</td>
                <td className="px-4 py-3 text-xs">{r.working_hours} hrs</td>
                <td className="px-4 py-3"><Badge tone={r.status === 'Present' ? 'emerald' : r.status === 'Absent' ? 'red' : 'amber'}>{r.status}</Badge></td>
              </tr>
            )) : (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">No attendance marked for {date}.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
