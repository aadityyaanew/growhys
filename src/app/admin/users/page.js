'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { ADMIN_ROLES } from '@/lib/constants';
import { formatDate } from '@/lib/utils';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', password: '', role: 'content_manager', is_active: 1 });

  async function load() {
    const res = await fetch('/api/users');
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Restricted to Super Admins.');
    else setUsers(data.users || []);
  }
  useEffect(() => { load(); }, []);

  async function create(e) {
    e.preventDefault();
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setOpen(false);
      setForm({ full_name: '', email: '', password: '', role: 'content_manager', is_active: 1 });
      load();
    } else {
      const d = await res.json();
      alert(d.error || 'Failed to create user');
    }
  }

  async function remove(id) {
    if (!confirm('Remove this admin account?')) return;
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    load();
  }

  const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#0B1224] focus:border-[#0052FF] focus:outline-none';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B1224]">Admin Users &amp; Roles</h1>
          <p className="mt-1 text-sm text-slate-500">Manage role-based access for Super Admin, Content, HR, Career, and Enquiry managers.</p>
        </div>
        {!error && (
          <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer">
            <Plus className="h-4 w-4" /> Add Admin User
          </button>
        )}
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto shadow-xs">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Last Login</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3.5 font-semibold text-[#0B1224]">{u.full_name}</td>
                  <td className="px-5 py-3.5 text-slate-600">{u.email}</td>
                  <td className="px-5 py-3.5"><Badge tone="violet">{String(u.role).replace(/_/g, ' ')}</Badge></td>
                  <td className="px-5 py-3.5"><Badge tone={u.is_active ? 'emerald' : 'neutral'}>{u.is_active ? 'Active' : 'Disabled'}</Badge></td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(u.last_login_at)}</td>
                  <td className="px-5 py-3.5 text-right">
                    {u.role !== 'super_admin' && (
                      <button onClick={() => remove(u.id)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Create Admin User">
        <form onSubmit={create} className="space-y-4">
          <div><label className="block text-xs font-semibold mb-1">Full Name *</label><input required className={inputClass} value={form.full_name} onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))} /></div>
          <div><label className="block text-xs font-semibold mb-1">Email *</label><input required type="email" className={inputClass} value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} /></div>
          <div><label className="block text-xs font-semibold mb-1">Password (min 8 chars) *</label><input required minLength={8} type="password" className={inputClass} value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} /></div>
          <div>
            <label className="block text-xs font-semibold mb-1">Role</label>
            <select className={inputClass} value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}>
              {ADMIN_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label} — {r.description}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#0B1224] px-5 py-2 text-sm font-semibold text-white cursor-pointer"><Save className="h-4 w-4" /> Create Admin</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
