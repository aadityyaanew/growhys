'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Layers,
  Grid2x2,
  BarChart3,
  Users2,
  Briefcase,
  FileUser,
  Inbox,
  Shield,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard' },
  { href: '/admin/content', label: 'Content & Settings', icon: FileText, perm: 'content' },
  { href: '/admin/brands', label: 'Brands', icon: Layers, perm: 'brands' },
  { href: '/admin/verticals', label: 'Business Verticals', icon: Grid2x2, perm: 'verticals' },
  { href: '/admin/impact', label: 'Impact Metrics', icon: BarChart3, perm: 'impact' },
  { href: '/admin/leadership', label: 'Leadership', icon: Users2, perm: 'leadership' },
  { href: '/admin/careers', label: 'Jobs & Internships', icon: Briefcase, perm: 'careers' },
  { href: '/admin/applications', label: 'Applications', icon: FileUser, perm: 'applications' },
  { href: '/admin/enquiries', label: 'Enquiries', icon: Inbox, perm: 'enquiries' },
  { href: '/admin/users', label: 'Admin Users', icon: Shield, perm: 'users' },
];

export default function AdminShell({ user, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (!user) return false;
    if (user.role === 'super_admin') return true;
    if (item.perm === 'dashboard') return true;
    return Array.isArray(user.permissions) && user.permissions.includes(item.perm);
  });

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-[#060B18] text-slate-300 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="h-[3px] w-full growhys-gradient-bar shrink-0" />
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="h-9 w-9 overflow-hidden rounded-lg bg-white p-0.5">
              <img
                src="/images/growhys-logo.jpg"
                alt="Growhys"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <div className="text-sm font-bold text-white leading-tight">Growhys CMS</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Admin Console</div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-[#0052FF] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-600 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="text-xs sm:text-sm font-medium text-slate-500">
            Growhys Innovations Private Limited
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-[#0B1224]">{user?.full_name || 'Admin'}</div>
              <div className="text-[11px] text-slate-500 capitalize">
                {String(user?.role || '').replace(/_/g, ' ')}
              </div>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B1224] text-xs font-bold text-white">
              {user?.full_name?.charAt(0) || 'A'}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
