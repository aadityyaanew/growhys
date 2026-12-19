import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { ROLE_PERMISSIONS } from './constants';

export const SESSION_COOKIE_NAME = 'growhys_admin_session';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET || 'growhys-dev-secret-change-in-production-min-32-chars';
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret());
}

export async function verifySessionToken(token) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload;
  } catch {
    return null;
  }
}

export async function getCurrentAdmin() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    const payload = await verifySessionToken(token);
    if (!payload || !payload.id) return null;
    return payload;
  } catch {
    return null;
  }
}

export function hasPermission(admin, moduleName) {
  if (!admin) return false;
  if (admin.role === 'super_admin') return true;
  if (Array.isArray(admin.permissions) && admin.permissions.length > 0) {
    return admin.permissions.includes(moduleName);
  }
  const defaults = ROLE_PERMISSIONS[admin.role] || [];
  return defaults.includes(moduleName);
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  };
}
