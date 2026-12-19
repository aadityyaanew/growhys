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
    const { full_name, role, permissions, is_active, new_password } = await request.json();
    const assignedPerms = Array.isArray(permissions) && permissions.length
      ? permissions
      : ROLE_PERMISSIONS[role] || ['dashboard'];

    if (new_password && String(new_password).length >= 8) {
      const hash = await hashPassword(new_password);
      await query(
        'UPDATE admin_users SET full_name = ?, role = ?, permissions = ?, is_active = ?, password_hash = ? WHERE id = ?',
        [full_name, role, JSON.stringify(assignedPerms), is_active ? 1 : 0, hash, Number(id)]
      );
    } else {
      await query(
        'UPDATE admin_users SET full_name = ?, role = ?, permissions = ?, is_active = ? WHERE id = ?',
        [full_name, role, JSON.stringify(assignedPerms), is_active ? 1 : 0, Number(id)]
      );
    }
    return NextResponse.json({ success: true });
  } catch (err) {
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
