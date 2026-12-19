'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  CalendarCheck2,
  FileText,
  Wallet,
  ReceiptIndianRupee,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ href: '/internal-portal', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard' }],
  },
  {
    label: 'HR Management',
    items: [
      { href: '/internal-portal/employees', label: 'Employee Directory', icon: Users, perm: 'employees' },
      { href: '/internal-portal/attendance', label: 'Attendance', icon: CalendarCheck2, perm: 'attendance' },
      { href: '/internal-portal/documents', label: 'Employee Documents', icon: FileText, perm: 'documents' },
    ],
  },
  {
    label: 'Payroll & Finance',
    items: [
      { href: '/internal-portal/payroll', label: 'Payroll & Payslips', icon: Wallet, perm: 'payroll' },
      { href: '/internal-portal/invoices', label: 'Invoice Management', icon: ReceiptIndianRupee, perm: 'invoices' },
    ],
  },
  {
    label: 'Analytics & Admin',
    items: [
      { href: '/internal-portal/reports', label: 'Reports & Exports', icon: BarChart3, perm: 'reports' },
      { href: '/internal-portal/settings', label: 'Settings & Audit', icon: Settings, perm: 'settings' },
    ],
  },
];

export default function PortalShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function canAccess(perm) {
    if (!user) return false;
    if (user.role === 'super_admin') return true;
    if (perm === 'dashboard') return true;
    return Array.isArray(user.permissions) && user.permissions.includes(perm);
  }

  async function logout() {
    await fetch('/api/portal/auth/logout', { method: 'POST' });
    router.push('/internal-portal/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F4F6FA] flex">
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-[#071022] text-slate-300 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="h-[3px] w-full growhys-gradient-bar shrink-0" />
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <Link href="/internal-portal" className="flex items-center gap-3">
            <div className="h-9 w-9 overflow-hidden rounded-lg bg-white p-0.5">
              <img src="/images/growhys-logo.jpg" alt="Growhys" className="h-full w-full object-contain" />
            </div>
            <div>
              <div className="text-sm font-bold text-white leading-tight">HR &amp; Finance</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Internal Portal</div>
            </div>
          </Link>
          <button type="button" onClick={() => setOpen(false)} className="lg:hidden text-slate-400 cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {NAV_GROUPS.map((grp) => {
            const visible = grp.items.filter((it) => canAccess(it.perm));
            if (!visible.length) return null;
            return (
              <div key={grp.label}>
                <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  {grp.label}
                </div>
                <div className="space-y-1">
                  {visible.map((item) => {
                    const Icon = item.icon;
                    const active = item.href === '/internal-portal' ? pathname === '/internal-portal' : pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                          active ? 'bg-[#0052FF] text-white shadow-sm' : 'text-slate-300 hover:bg-white/8 hover:text-white'
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 rounded-xl bg-white/5 px-3 py-2 text-[11px] text-slate-400 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Authorized Personnel Only</span>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/15 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => setOpen(true)} className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-600 cursor-pointer">
            <Menu className="h-5 w-5" />
          </button>
          <div className="text-xs sm:text-sm font-semibold text-slate-600 truncate">
            Growhys Innovations Pvt. Ltd. — <span className="text-slate-400 font-normal">Corporate • Hyskilled • Compare Degree</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-[#0B1224]">{user?.full_name}</div>
              <div className="text-[11px] text-[#0052FF] font-semibold capitalize">
                {String(user?.role || '').replace(/_/g, ' ')}
              </div>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#071022] text-xs font-bold text-white">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
