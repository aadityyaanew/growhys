import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hashPassword } from '@/lib/auth';
import { ROLE_PERMISSIONS } from '@/lib/constants';
import { safeJsonParse } from '@/lib/utils';

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin || admin.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const rows = await query(
      'SELECT id, full_name, email, role, permissions, is_active, last_login_at, created_at FROM admin_users ORDER BY created_at ASC'
    );
    return NextResponse.json({
      users: rows.map((u) => ({ ...u, permissions: safeJsonParse(u.permissions, []) })),
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function POST(request) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const { full_name, email, password, role, permissions, is_active = 1 } = await request.json();
    if (!full_name || !email || !password || String(password).length < 8) {
      return NextResponse.json(
        { error: 'Full name, email, and a password of at least 8 characters are required.' },
        { status: 400 }
      );
    }
    const hash = await hashPassword(password);
    const assignedPerms = Array.isArray(permissions) && permissions.length
      ? permissions
      : ROLE_PERMISSIONS[role] || ['dashboard'];

    const res = await query(
      `INSERT INTO admin_users (full_name, email, password_hash, role, permissions, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [full_name.trim(), email.trim().toLowerCase(), hash, role || 'content_manager', JSON.stringify(assignedPerms), is_active ? 1 : 0]
    );
    return NextResponse.json({ id: res.insertId }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
