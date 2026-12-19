'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Inbox, FileUser, Briefcase, GraduationCap, Layers, ArrowRight } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';

export default function AdminDashboardClient() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/stats')
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch(() => setError('Unable to load dashboard stats.'));
  }, []);

  const cards = [
    { label: 'Total Enquiries', value: data?.totals?.enquiries ?? '—', icon: Inbox, color: '#0052FF', href: '/admin/enquiries' },
    { label: 'Career Applications', value: data?.totals?.applications ?? '—', icon: FileUser, color: '#6D28D9', href: '/admin/applications' },
    { label: 'Active Job Openings', value: data?.totals?.activeJobs ?? '—', icon: Briefcase, color: '#E11D8F', href: '/admin/careers' },
    { label: 'Active Internships', value: data?.totals?.activeInternships ?? '—', icon: GraduationCap, color: '#FF6B00', href: '/admin/careers' },
    { label: 'Operating Brands', value: data?.totals?.brands ?? '—', icon: Layers, color: '#0EA5E9', href: '/admin/brands' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0B1224]">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-slate-500">
          Live operational snapshot for Growhys Innovations Private Limited.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {error} — Ensure MySQL is running and run <code className="font-mono font-semibold">npm run db:seed</code>.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              href={c.href}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-300 hover:shadow-md transition-all"
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: c.color }}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-4 font-display text-3xl font-extrabold text-[#0B1224]">
                {c.value}
              </div>
              <div className="mt-1 text-xs font-medium text-slate-500">{c.label}</div>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Applications */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0B1224]">Recent Applications</h2>
            <Link href="/admin/applications" className="text-xs font-semibold text-[#0052FF] hover:underline inline-flex items-center gap-1">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data?.recentApplications?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentApplications.map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0B1224] truncate">{a.full_name}</div>
                    <div className="text-xs text-slate-500 truncate">
                      {a.role_applied} • {formatDate(a.created_at)}
                    </div>
                  </div>
                  <Badge tone="blue">{a.status}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-6 text-center">No applications received yet.</p>
          )}
        </div>

        {/* Recent Enquiries */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#0B1224]">Recent Contact Enquiries</h2>
            <Link href="/admin/enquiries" className="text-xs font-semibold text-[#0052FF] hover:underline inline-flex items-center gap-1">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data?.recentEnquiries?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentEnquiries.map((e) => (
                <div key={e.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#0B1224] truncate">{e.full_name}</div>
                    <div className="text-xs text-slate-500 truncate">
                      {e.category} • {formatDate(e.created_at)}
                    </div>
                  </div>
                  <Badge tone="emerald">{e.status}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-6 text-center">No enquiries submitted yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
