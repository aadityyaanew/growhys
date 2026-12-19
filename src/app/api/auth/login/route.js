import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import {
  verifyPassword,
  createSessionToken,
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
} from '@/lib/auth';
import { safeJsonParse } from '@/lib/utils';

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const rows = await query(
      'SELECT id, full_name, email, password_hash, role, permissions, is_active FROM admin_users WHERE email = ? LIMIT 1',
      [email]
    );
    const user = rows[0];

    if (!user || !user.is_active) {
      return NextResponse.json({ error: 'Invalid credentials or account deactivated.' }, { status: 401 });
    }

    const match = await verifyPassword(password, user.password_hash);
    if (!match) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    await query('UPDATE admin_users SET last_login_at = NOW() WHERE id = ?', [user.id]);

    const permissions = safeJsonParse(user.permissions, []);
    const token = await createSessionToken({
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      permissions,
    });

    const response = NextResponse.json({
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        permissions,
      },
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch (err) {
    console.error('[LOGIN ERROR]', err?.message);
    return NextResponse.json(
      { error: 'Unable to authenticate right now. Ensure MySQL is running and seeded.' },
      { status: 500 }
    );
  }
}
