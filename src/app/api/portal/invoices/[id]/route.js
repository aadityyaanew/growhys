import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { logPortalAudit } from '@/lib/portal/audit';

export async function PUT(request, { params }) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'invoices')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { id } = await params;
  const b = await request.json();
  await query(
    `UPDATE portal_invoices SET payment_status = ?, payment_date = ?, remarks = ?, revision_number = revision_number + 1 WHERE id = ?`,
    [b.payment_status, b.payment_date || null, b.remarks || null, Number(id)]
  );
  await logPortalAudit({ user, action: 'UPDATE', module: 'invoices', entityType: 'invoice', entityId: id, details: `Updated invoice payment status to ${b.payment_status}` });
  return NextResponse.json({ success: true });
}

export async function DELETE(_request, { params }) {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'super_admin') {
    return NextResponse.json({ error: 'Only Super Admin can delete invoices.' }, { status: 403 });
  }
  const { id } = await params;
  await query('DELETE FROM portal_invoices WHERE id = ?', [Number(id)]);
  await logPortalAudit({ user, action: 'DELETE', module: 'invoices', entityType: 'invoice', entityId: id, details: 'Deleted invoice' });
  return NextResponse.json({ success: true });
}
