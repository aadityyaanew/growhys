import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { logPortalAudit } from '@/lib/portal/audit';

export async function PUT(request, { params }) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'payroll')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { id } = await params;
  const { approval_status } = await request.json();

  if ((approval_status === 'Approved' || approval_status === 'Issued') && user.role === 'hr_manager') {
    // Only Super Admin or Finance Manager can approve/issue payroll
    return NextResponse.json({ error: 'Only Finance Manager or Super Admin can approve/issue payroll.' }, { status: 403 });
  }

  await query(
    `UPDATE portal_payroll SET approval_status = ?, approved_by = ?, issued_at = ${approval_status === 'Issued' ? 'NOW()' : 'issued_at'} WHERE id = ?`,
    [approval_status, approval_status === 'Approved' ? user.id : null, Number(id)]
  );
  await logPortalAudit({ user, action: 'STATUS_CHANGE', module: 'payroll', entityType: 'payslip', entityId: id, details: `Changed payroll status to ${approval_status}` });
  return NextResponse.json({ success: true });
}
