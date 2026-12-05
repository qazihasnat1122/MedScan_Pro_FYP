import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  getSessionCookie,
  getSafeRedirectUrl,
  hasCsrfHeader,
  isAdminRoute,
  isAuthRoute,
  isProtectedRoute,
} from '@/lib/auth/middleware-utils';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. CSRF guard for API mutations
  if (pathname.startsWith('/api/') && !hasCsrfHeader(request)) {
    return NextResponse.json(
      { error: 'CSRF guard: missing X-Requested-With header' },
      { status: 403 }
    );
  }

  const sessionCookie = getSessionCookie(request);

  // 2. Auth routes (/login, /register): redirect if session cookie exists
  if (isAuthRoute(pathname) && sessionCookie) {
    return NextResponse.redirect(getSafeRedirectUrl('/dashboard', request));
  }

  // 3. Protected routes: redirect to login if no session cookie
  if (isProtectedRoute(pathname) && !sessionCookie) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized: session required' }, { status: 401 });
    }
    const loginUrl = getSafeRedirectUrl('/login', request);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};

