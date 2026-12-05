import { NextRequest, NextResponse } from 'next/server';
import { createSessionCookie, revokeSession, verifySession, SESSION_COOKIE_NAME } from '@/lib/auth/session';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }
    return NextResponse.json({ authenticated: true, user: session });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Session verification failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { idToken } = await request.json();
    if (!idToken || typeof idToken !== 'string') {
      return NextResponse.json({ error: 'Missing or invalid idToken' }, { status: 400 });
    }

    const { sessionCookie, decoded, companyId, companyRole, platformRole } = await createSessionCookie(idToken);
    
    const response = NextResponse.json({
      success: true,
      user: {
        uid: decoded.uid,
        email: decoded.email,
        platformRole: platformRole || (decoded['platformRole'] as string | undefined) || 'consumer',
        companyId: companyId || (decoded['companyId'] as string | undefined),
        companyRole: companyRole || (decoded['companyRole'] as string | undefined),
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      maxAge: 5 * 24 * 60 * 60, // 5 days
      path: '/',
    });

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Session creation failed';
    return NextResponse.json({ error: message }, { status: 401 });
  }
}

export async function DELETE() {
  try {
    await revokeSession();
    const response = NextResponse.json({ success: true });
    
    response.cookies.set(SESSION_COOKIE_NAME, '', {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/',
    });
    
    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Session revocation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
