import { NextResponse } from 'next/server';
import { PORTAL_COOKIE_NAME } from '@/lib/portal/auth';

export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete(PORTAL_COOKIE_NAME);
  return res;
}
