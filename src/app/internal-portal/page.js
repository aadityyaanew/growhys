'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, UserCheck, UserMinus, Clock, ReceiptIndianRupee, Wallet, FileText } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { PORTAL_BRANDS } from '@/lib/portal/constants';

export default function PortalDashboardPage() {
  const [brand, setBrand] = useState('all');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/portal/dashboard?brand=${encodeURIComponent(brand)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch(() => setError('Unable to load portal dashboard.'));
  }, [brand]);

  const hrCards = [
    { label: 'Total Employees', value: data?.hr?.total ?? 0, icon: Users, color: '#0052FF' },
    { label: 'Active Employees', value: data?.hr?.active ?? 0, icon: UserCheck, color: '#059669' },
    { label: 'On Notice Period', value: data?.hr?.notice_period ?? 0, icon: Clock, color: '#D97706' },
    { label: 'Inactive / Exited', value: data?.hr?.inactive ?? 0, icon: UserMinus, color: '#64748B' },
  ];

  const finCards = [
    { label: 'Total Invoices', value: data?.finance?.total ?? 0, icon: ReceiptIndianRupee, color: '#0B1224' },
    { label: 'Paid Invoices', value: data?.finance?.paid_count ?? 0, icon: ReceiptIndianRupee, color: '#059669' },
    { label: 'Pending / Unpaid', value: Number(data?.finance?.pending_count || 0) + Number(data?.finance?.unpaid_count || 0), icon: ReceiptIndianRupee, color: '#C8102E' },
    { label: 'Total Invoice Value', value: `₹${Number(data?.finance?.total_value || 0).toLocaleString('en-IN')}`, icon: Wallet, color: '#6D28D9' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">HR &amp; Finance Overview</h1>
          <p className="mt-1 text-sm text-slate-500">Centralized workforce, payroll, and billing intelligence.</p>
        </div>
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#0B1224]"
        >
          <option value="all">All Brands &amp; Entities</option>
          {PORTAL_BRANDS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error} — Ensure MySQL is running and execute <code className="font-mono font-semibold">npm run portal:seed</code>.
        </div>
      )}

      {/* HR Overview */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500 mb-3">HR Overview</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {hrCards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl text-white" style={{ backgroundColor: c.color }}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-4 font-display text-3xl font-extrabold text-[#0B1224]">{c.value}</div>
                <div className="mt-1 text-xs font-medium text-slate-500">{c.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Finance Overview */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500 mb-3">Finance Overview</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {finCards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl text-white" style={{ backgroundColor: c.color }}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-4 font-display text-2xl font-extrabold text-[#0B1224] truncate">{c.value}</div>
                <div className="mt-1 text-xs font-medium text-slate-500">{c.label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Activities */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#0B1224]">Recently Added Employees</h3>
            <Link href="/internal-portal/employees" className="text-xs font-semibold text-[#0052FF] hover:underline">Manage →</Link>
          </div>
          {data?.recent?.employees?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recent.employees.map((e) => (
                <div key={e.id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-semibold text-[#0B1224]">{e.full_name}</div>
                    <div className="text-xs text-slate-500">{e.employee_code} • {e.designation}</div>
                  </div>
                  <Badge tone="blue">{e.assigned_brand}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-slate-400">No employees added yet.</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#0B1224]">Recent Invoices</h3>
            <Link href="/internal-portal/invoices" className="text-xs font-semibold text-[#0052FF] hover:underline">Manage →</Link>
          </div>
          {data?.recent?.invoices?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recent.invoices.map((inv) => (
                <div key={inv.id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-semibold text-[#0B1224]">{inv.invoice_number} — {inv.issued_to_name}</div>
                    <div className="text-xs text-slate-500">{inv.assigned_brand} • ₹{Number(inv.total_amount).toLocaleString('en-IN')}</div>
                  </div>
                  <Badge tone={inv.payment_status === 'Paid' ? 'emerald' : 'amber'}>{inv.payment_status}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-slate-400">No invoices recorded yet.</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#0B1224] flex items-center gap-2"><FileText className="h-4 w-4 text-[#0052FF]" /> Recently Generated HR Documents</h3>
            <Link href="/internal-portal/documents" className="text-xs font-semibold text-[#0052FF] hover:underline">Open Generator →</Link>
          </div>
          {data?.recent?.documents?.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.recent.documents.map((d) => (
                <div key={d.id} className="rounded-xl border border-slate-200 p-3.5 text-xs">
                  <div className="font-bold text-[#0B1224]">{d.document_type}</div>
                  <div className="font-mono text-slate-500 mt-0.5">{d.document_number}</div>
                  <div className="mt-2"><Badge tone="violet">{d.assigned_brand}</Badge></div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-slate-400">No HR documents generated yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
