import { NextRequest, NextResponse } from 'next/server';
import { verifySession, SESSION_COOKIE_NAME } from '@/lib/auth/session';
import { getSafeRedirectUrl } from '@/lib/auth/middleware-utils';

export const dynamic = 'force-dynamic';

/**
 * Clears a session cookie that no longer verifies (expired, revoked, or
 * orphaned by an emulator reset) and sends the user to the login page.
 *
 * Without this, the Edge middleware (cookie present => /login redirects to
 * /dashboard) and /dashboard (session invalid => redirect to /login) bounce
 * forever, so every "Login" link silently appears to do nothing.
 *
 * Safety: the cookie is only deleted when it FAILS verification; a valid
 * session is simply forwarded to /dashboard.
 */
export async function GET(request: NextRequest) {
  const session = await verifySession();
  if (session) {
    return NextResponse.redirect(getSafeRedirectUrl('/dashboard', request));
  }
  const response = NextResponse.redirect(getSafeRedirectUrl('/login?session=expired', request));
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
