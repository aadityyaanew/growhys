import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import {
  verifyPortalPassword,
  createPortalToken,
  PORTAL_COOKIE_NAME,
  getPortalCookieOptions,
} from '@/lib/portal/auth';
import { logPortalLogin } from '@/lib/portal/audit';
import { safeJsonParse } from '@/lib/utils';

export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  const userAgent = request.headers.get('user-agent') || '';
  try {
    const body = await request.json();
    const identifier = String(body.identifier || body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!identifier || !password) {
      return NextResponse.json({ error: 'Email/Username and password are required.' }, { status: 400 });
    }

    const rows = await query(
      `SELECT id, full_name, username, email, password_hash, role, permissions, is_active
       FROM portal_users
       WHERE LOWER(email) = ? OR LOWER(username) = ?
       LIMIT 1`,
      [identifier, identifier]
    );
    const user = rows[0];

    if (!user || !user.is_active) {
      await logPortalLogin({ userId: user?.id, email: identifier, status: 'failed', ip, userAgent });
      return NextResponse.json({ error: 'Invalid credentials or deactivated account.' }, { status: 401 });
    }

    const ok = await verifyPortalPassword(password, user.password_hash);
    if (!ok) {
      await logPortalLogin({ userId: user.id, email: identifier, status: 'failed', ip, userAgent });
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    await query('UPDATE portal_users SET last_login_at = NOW() WHERE id = ?', [user.id]);
    await logPortalLogin({ userId: user.id, email: user.email, status: 'success', ip, userAgent });

    const permissions = safeJsonParse(user.permissions, []);
    const token = await createPortalToken({
      id: user.id,
      full_name: user.full_name,
      username: user.username,
      email: user.email,
      role: user.role,
      permissions,
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        full_name: user.full_name,
        username: user.username,
        email: user.email,
        role: user.role,
        permissions,
      },
    });
    res.cookies.set(PORTAL_COOKIE_NAME, token, getPortalCookieOptions());
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Portal authentication unavailable. Run npm run portal:seed first.' },
      { status: 500 }
    );
  }
}
