import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser, hasPortalPermission } from '@/lib/portal/auth';
import { generatePayslipPdf } from '@/lib/portal/pdf';

export async function GET(_request, { params }) {
  const user = await getCurrentPortalUser();
  if (!user || !hasPortalPermission(user, 'payroll')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const { id } = await params;
    const [payroll] = await query('SELECT * FROM portal_payroll WHERE id = ?', [Number(id)]);
    if (!payroll) return NextResponse.json({ error: 'Payslip not found' }, { status: 404 });
    const [emp] = await query('SELECT * FROM portal_employees WHERE id = ?', [payroll.employee_id]);
    const pdfBytes = await generatePayslipPdf(payroll, emp);

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${payroll.payslip_number}.pdf"`,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err?.message }, { status: 500 });
  }
}
