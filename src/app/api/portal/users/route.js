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

export async function PUT(request) {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'super_admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const body = await request.json();
    const id = Number(body.id);
    if (!id) return NextResponse.json({ error: 'Valid user ID is required.' }, { status: 400 });

    const existing = await query('SELECT id, username, email, role, is_active FROM portal_users WHERE id = ? LIMIT 1', [id]);
    if (!existing.length) return NextResponse.json({ error: 'User not found.' }, { status: 404 });

    const full_name = String(body.full_name || '').trim();
    const username = String(body.username || '').trim().toLowerCase();
    const email = String(body.email || '').trim().toLowerCase();
    const role = body.role || existing[0].role;
    const is_active = body.is_active === undefined ? existing[0].is_active : (body.is_active ? 1 : 0);
    const new_password = body.new_password ? String(body.new_password) : '';

    if (!full_name || !username || !email) {
      return NextResponse.json({ error: 'Full name, username (User ID), and email are required.' }, { status: 400 });
    }
    if (new_password && new_password.length < 8) {
      return NextResponse.json({ error: 'New password must be at least 8 characters.' }, { status: 400 });
    }
    if (id === Number(user.id) && !is_active) {
      return NextResponse.json({ error: 'You cannot deactivate your own account.' }, { status: 400 });
    }

    const perms = PORTAL_DEFAULT_PERMISSIONS[role] || ['dashboard'];

    if (new_password) {
      const hash = await hashPortalPassword(new_password);
      await query(
        `UPDATE portal_users
         SET full_name = ?, username = ?, email = ?, role = ?, permissions = ?, is_active = ?, password_hash = ?
         WHERE id = ?`,
        [full_name, username, email, role, JSON.stringify(perms), is_active, hash, id]
      );
    } else {
      await query(
        `UPDATE portal_users
         SET full_name = ?, username = ?, email = ?, role = ?, permissions = ?, is_active = ?
         WHERE id = ?`,
        [full_name, username, email, role, JSON.stringify(perms), is_active, id]
      );
    }

    const details = new_password
      ? `Updated portal account @${username} (${email}) and reset password`
      : `Updated portal account @${username} (${email})`;
    await logPortalAudit({ user, action: 'UPDATE', module: 'users', entityId: String(id), details });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err?.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'That username or email is already in use.' }, { status: 409 });
    }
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
