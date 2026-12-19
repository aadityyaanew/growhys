'use client';

import { Download, Users, CalendarCheck2, Wallet, ReceiptIndianRupee } from 'lucide-react';

const REPORTS = [
  { type: 'employees', title: 'Employee Directory Report', desc: 'Complete list of employees with brand, department, designation, joining date, and net salary.', icon: Users, color: '#0052FF' },
  { type: 'attendance', title: 'Attendance Register Report', desc: 'All marked attendance logs with check-in/out times, working hours, and status.', icon: CalendarCheck2, color: '#059669' },
  { type: 'payroll', title: 'Monthly Payroll Report', desc: 'Payslip register with payable days, gross earnings, deductions, net salary, and approval status.', icon: Wallet, color: '#6D28D9' },
  { type: 'invoices', title: 'Invoice & Finance Register', desc: 'Generated and uploaded invoices with taxable value, GST, totals, brand, and payment status.', icon: ReceiptIndianRupee, color: '#C8102E' },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0B1224]">Reports &amp; Exports</h1>
        <p className="mt-1 text-sm text-slate-500">Download role-authorized HR, Attendance, Payroll, and Finance registers as CSV / Excel.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {REPORTS.map((r) => {
          const Icon = r.icon;
          return (
            <div key={r.type} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl text-white" style={{ backgroundColor: r.color }}>
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#0B1224]">{r.title}</h2>
                <p className="mt-1.5 text-sm text-slate-600">{r.desc}</p>
              </div>
              <div className="mt-5">
                <a
                  href={`/api/portal/reports?type=${r.type}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#071022] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#13203C]"
                >
                  <Download className="h-4 w-4" /> Export CSV / Excel
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
