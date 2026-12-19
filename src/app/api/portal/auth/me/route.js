import { NextResponse } from 'next/server';
import { getCurrentPortalUser } from '@/lib/portal/auth';

export async function GET() {
  const user = await getCurrentPortalUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({ user });
}
