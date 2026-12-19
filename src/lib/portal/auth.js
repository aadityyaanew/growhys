import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { PORTAL_DEFAULT_PERMISSIONS } from './constants';

export const PORTAL_COOKIE_NAME = 'growhys_portal_session';

function getSecret() {
  const secret = process.env.PORTAL_JWT_SECRET || process.env.JWT_SECRET || 'growhys-portal-dev-secret-change-in-production-32';
  return new TextEncoder().encode(secret);
}

export async function hashPortalPassword(password) {
  return bcrypt.hash(password, 12);
}

export async function verifyPortalPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export async function createPortalToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(getSecret());
}

export async function verifyPortalToken(token) {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload;
  } catch {
    return null;
  }
}

export async function getCurrentPortalUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(PORTAL_COOKIE_NAME)?.value;
    if (!token) return null;
    const payload = await verifyPortalToken(token);
    if (!payload || !payload.id) return null;
    return payload;
  } catch {
    return null;
  }
}

export function hasPortalPermission(user, perm) {
  if (!user) return false;
  if (user.role === 'super_admin') return true;
  if (Array.isArray(user.permissions) && user.permissions.length > 0) {
    return user.permissions.includes(perm);
  }
  const defaults = PORTAL_DEFAULT_PERMISSIONS[user.role] || [];
  return defaults.includes(perm);
}

export function getPortalCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 12,
  };
}
