import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const ADMIN_COOKIE = 'growhys_admin_session';
const PORTAL_COOKIE = 'growhys_portal_session';

function getAdminSecret() {
  return new TextEncoder().encode(
    process.env.JWT_SECRET || 'growhys-dev-secret-change-in-production-min-32-chars'
  );
}

function getPortalSecret() {
  return new TextEncoder().encode(
    process.env.PORTAL_JWT_SECRET || process.env.JWT_SECRET || 'growhys-portal-dev-secret-change-in-production-32'
  );
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // 1. Protect Public Website CMS (/admin)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const token = request.cookies.get(ADMIN_COOKIE)?.value;
    if (!token) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
    try {
      await jwtVerify(token, getAdminSecret());
      return NextResponse.next();
    } catch {
      const res = NextResponse.redirect(new URL('/admin/login', request.url));
      res.cookies.delete(ADMIN_COOKIE);
      return res;
    }
  }

  // 2. Protect Internal HR & Finance Portal (/internal-portal)
  if (pathname.startsWith('/internal-portal') && pathname !== '/internal-portal/login') {
    const token = request.cookies.get(PORTAL_COOKIE)?.value;
    if (!token) {
      const loginUrl = new URL('/internal-portal/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
    try {
      await jwtVerify(token, getPortalSecret());
      return NextResponse.next();
    } catch {
      const res = NextResponse.redirect(new URL('/internal-portal/login', request.url));
      res.cookies.delete(PORTAL_COOKIE);
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/internal-portal/:path*'],
};
