import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hashPortalPassword } from '@/lib/portal/auth';
import { PORTAL_DEFAULT_PERMISSIONS } from '@/lib/portal/constants';
import { logPortalAudit } from '@/lib/portal/audit';
import { safeJsonParse } from '@/lib/utils';

export async function GET() {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'super_admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const rows = await query('SELECT id, full_name, username, email, role, permissions, is_active, last_login_at, created_at FROM portal_users ORDER BY id ASC');
  return NextResponse.json({ users: rows.map((u) => ({ ...u, permissions: safeJsonParse(u.permissions, []) })) });
}

export async function POST(request) {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'super_admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const { full_name, username, email, password, role } = await request.json();
    const hash = await hashPortalPassword(password);
    const perms = PORTAL_DEFAULT_PERMISSIONS[role] || ['dashboard'];
    const res = await query(
      `INSERT INTO portal_users (full_name, username, email, password_hash, role, permissions, is_active) VALUES (?,?,?,?,?,?,1)`,
      [full_name, username.toLowerCase().trim(), email.toLowerCase().trim(), hash, role, JSON.stringify(perms)]
    );
    await logPortalAudit({ user, action: 'CREATE', module: 'users', entityId: email, details: `Created portal account (${role})` });
    return NextResponse.json({ id: res.insertId }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'super_admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get('id'));
  if (id === Number(user.id)) return NextResponse.json({ error: 'Cannot delete own account' }, { status: 400 });
  await query('DELETE FROM portal_users WHERE id = ?', [id]);
  return NextResponse.json({ success: true });
}
