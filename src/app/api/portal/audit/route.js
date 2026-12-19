import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getCurrentPortalUser } from '@/lib/portal/auth';

export async function GET() {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'super_admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const [auditLogs, loginHistory] = await Promise.all([
    query('SELECT * FROM portal_audit_logs ORDER BY created_at DESC LIMIT 100'),
    query('SELECT * FROM portal_login_history ORDER BY created_at DESC LIMIT 50'),
  ]);
  return NextResponse.json({ auditLogs, loginHistory });
}
