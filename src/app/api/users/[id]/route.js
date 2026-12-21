import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentAdmin, hashPassword } from '@/lib/auth';
import { ROLE_PERMISSIONS } from '@/lib/constants';

export async function PUT(request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const { id } = await params;
    const body = await request.json();
    const full_name = String(body.full_name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const role = body.role || 'content_manager';
    const permissions = body.permissions;
    const is_active = body.is_active ? 1 : 0;
    const new_password = body.new_password ? String(body.new_password) : '';

    if (!full_name || !email) {
      return NextResponse.json({ error: 'Full name and email (User ID) are required.' }, { status: 400 });
    }
    if (new_password && new_password.length < 8) {
      return NextResponse.json({ error: 'New password must be at least 8 characters.' }, { status: 400 });
    }
    if (Number(id) === Number(admin.id) && !is_active) {
      return NextResponse.json({ error: 'You cannot deactivate your own account.' }, { status: 400 });
    }

    const assignedPerms = Array.isArray(permissions) && permissions.length
      ? permissions
      : ROLE_PERMISSIONS[role] || ['dashboard'];

    if (new_password) {
      const hash = await hashPassword(new_password);
      await query(
        'UPDATE admin_users SET full_name = ?, email = ?, role = ?, permissions = ?, is_active = ?, password_hash = ? WHERE id = ?',
        [full_name, email, role, JSON.stringify(assignedPerms), is_active, hash, Number(id)]
      );
    } else {
      await query(
        'UPDATE admin_users SET full_name = ?, email = ?, role = ?, permissions = ?, is_active = ? WHERE id = ?',
        [full_name, email, role, JSON.stringify(assignedPerms), is_active, Number(id)]
      );
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err?.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'That email (User ID) is already in use.' }, { status: 409 });
    }
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { id } = await params;
  if (Number(id) === Number(admin.id)) {
    return NextResponse.json({ error: 'You cannot delete your own account.' }, { status: 400 });
  }
  await query('DELETE FROM admin_users WHERE id = ?', [Number(id)]);
  return NextResponse.json({ success: true });
}
