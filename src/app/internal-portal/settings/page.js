'use client';

import { useEffect, useState } from 'react';
import { Save, Plus, Trash2, Shield } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { PORTAL_ROLES } from '@/lib/portal/constants';
import { formatDate } from '@/lib/utils';

export default function PortalSettingsPage() {
  const [settings, setSettings] = useState({});
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [newUser, setNewUser] = useState({ full_name: '', username: '', email: '', password: '', role: 'hr_manager' });

  async function load() {
    const t = await fetch('/api/portal/templates').then((r) => r.json());
    setSettings(t.settings || {});
    const u = await fetch('/api/portal/users').then((r) => r.json());
    if (u.users) setUsers(u.users);
    const a = await fetch('/api/portal/audit').then((r) => r.json());
    if (a.auditLogs) setAuditLogs(a.auditLogs);
    if (a.loginHistory) setLoginHistory(a.loginHistory);
  }
  useEffect(() => { load(); }, []);

  async function saveSettings(e) {
    e.preventDefault();
    await fetch('/api/portal/templates', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings }),
    });
    alert('Settings saved.');
  }

  async function createUser(e) {
    e.preventDefault();
    const res = await fetch('/api/portal/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
    });
    if (res.ok) {
      setNewUser({ full_name: '', username: '', email: '', password: '', role: 'hr_manager' });
      load();
    } else {
      const d = await res.json();
      alert(d.error || 'Error creating user');
    }
  }

  const input = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0B1224]">Settings, Users &amp; Audit Logs</h1>
        <p className="mt-1 text-sm text-slate-500">Super Admin controls for legal employer templates, RBAC accounts, and activity trails.</p>
      </div>

      {/* Company & Template Settings */}
      <form onSubmit={saveSettings} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
        <h2 className="text-base font-bold text-[#0B1224]">Company &amp; Document Template Settings</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="block text-xs font-semibold mb-1">Legal Employer</label><input className={input} value={settings.legal_employer || ''} onChange={(e) => setSettings((p) => ({ ...p, legal_employer: e.target.value }))} /></div>
          <div><label className="block text-xs font-semibold mb-1">CIN</label><input className={input} value={settings.cin || ''} onChange={(e) => setSettings((p) => ({ ...p, cin: e.target.value }))} /></div>
          <div><label className="block text-xs font-semibold mb-1">Authorized Signatory</label><input className={input} value={settings.signatory_name || ''} onChange={(e) => setSettings((p) => ({ ...p, signatory_name: e.target.value }))} /></div>
          <div><label className="block text-xs font-semibold mb-1">Signatory Designation</label><input className={input} value={settings.signatory_designation || ''} onChange={(e) => setSettings((p) => ({ ...p, signatory_designation: e.target.value }))} /></div>
          <div><label className="block text-xs font-semibold mb-1">Company GSTIN</label><input className={input} value={settings.gstin || ''} onChange={(e) => setSettings((p) => ({ ...p, gstin: e.target.value }))} /></div>
          <div><label className="block text-xs font-semibold mb-1">Invoice Prefix</label><input className={input} value={settings.invoice_prefix || 'GRW-INV'} onChange={(e) => setSettings((p) => ({ ...p, invoice_prefix: e.target.value }))} /></div>
        </div>
        <div><label className="block text-xs font-semibold mb-1">Bank Details (printed on invoices)</label><textarea rows={2} className={input} value={settings.bank_details || ''} onChange={(e) => setSettings((p) => ({ ...p, bank_details: e.target.value }))} /></div>
        <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#071022] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"><Save className="h-4 w-4" /> Save Template Settings</button>
      </form>

      {/* Portal Users */}
      {users.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
          <h2 className="text-base font-bold text-[#0B1224] flex items-center gap-2"><Shield className="h-4 w-4 text-[#0052FF]" /> Authorized Portal Users</h2>
          <div className="divide-y divide-slate-100">
            {users.map((u) => (
              <div key={u.id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <span className="font-semibold text-[#0B1224]">{u.full_name}</span>{' '}
                  <span className="text-xs text-slate-500">({u.email} • @{u.username})</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="blue">{String(u.role).replace(/_/g, ' ')}</Badge>
                  {u.role !== 'super_admin' && (
                    <button onClick={async () => { await fetch(`/api/portal/users?id=${u.id}`, { method: 'DELETE' }); load(); }} className="text-rose-600 p-1 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={createUser} className="grid gap-2 sm:grid-cols-5 pt-4 border-t border-slate-100">
            <input required placeholder="Full Name" className={input} value={newUser.full_name} onChange={(e) => setNewUser((p) => ({ ...p, full_name: e.target.value }))} />
            <input required placeholder="Username" className={input} value={newUser.username} onChange={(e) => setNewUser((p) => ({ ...p, username: e.target.value }))} />
            <input required type="email" placeholder="Official Email" className={input} value={newUser.email} onChange={(e) => setNewUser((p) => ({ ...p, email: e.target.value }))} />
            <input required type="password" minLength={8} placeholder="Password" className={input} value={newUser.password} onChange={(e) => setNewUser((p) => ({ ...p, password: e.target.value }))} />
            <div className="flex gap-2">
              <select className={input} value={newUser.role} onChange={(e) => setNewUser((p) => ({ ...p, role: e.target.value }))}>{PORTAL_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select>
              <button type="submit" className="rounded-xl bg-[#0052FF] px-3 text-white cursor-pointer"><Plus className="h-4 w-4" /></button>
            </div>
          </form>
        </div>
      )}

      {/* Audit & Login History */}
      {(auditLogs.length > 0 || loginHistory.length > 0) && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-[#0B1224] mb-3">Recent Activity Audit Log</h3>
            <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
              {auditLogs.map((l) => (
                <div key={l.id} className="border-b border-slate-100 pb-2">
                  <div className="font-semibold text-[#0B1224]">{l.user_name} • {l.action} ({l.module})</div>
                  <div className="text-slate-600">{l.details}</div>
                  <div className="text-slate-400">{formatDate(l.created_at)}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-[#0B1224] mb-3">Login History</h3>
            <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
              {loginHistory.map((h) => (
                <div key={h.id} className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div>
                    <div className="font-medium text-[#0B1224]">{h.email_attempted}</div>
                    <div className="text-slate-400">{formatDate(h.created_at)} • {h.ip_address}</div>
                  </div>
                  <Badge tone={h.status === 'success' ? 'emerald' : 'red'}>{h.status}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
