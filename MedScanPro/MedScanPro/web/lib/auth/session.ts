/**
 * Session cookie management — SERVER-ONLY.
 * Uses Firebase Admin Auth to mint and verify session cookies.
 *
 * Cookie spec:
 *   - HttpOnly: true
 *   - Secure: true (production)
 *   - SameSite: Strict
 *   - MaxAge: 5 days (432 000 s)
 *   - Path: /
 */
import { cookies } from 'next/headers';
import { getAdminAuth, getAdminFirestore } from '@/lib/firebase/admin';
import type * as admin from 'firebase-admin';

export const SESSION_COOKIE_NAME = '__medscan_session';
const SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

export interface SessionPayload {
  uid: string;
  email?: string | undefined;
  platformRole: string;
  companyId?: string | undefined;
  companyRole?: string | undefined;
}

/**
 * Creates a Firebase session cookie from a fresh ID token and sets it on the
 * HTTP response via the Next.js cookies() API.
 * Returns the raw sessionCookie string and decoded claims.
 */
export async function createSessionCookie(
  idToken: string
): Promise<{
  sessionCookie: string;
  decoded: admin.auth.DecodedIdToken;
  companyId?: string | undefined;
  companyRole?: string | undefined;
  platformRole?: string | undefined;
}> {
  const auth = getAdminAuth();

  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: SESSION_DURATION_MS,
  });

  // Retrieve the decoded token to persist role in cookie claims
  const decoded = await auth.verifySessionCookie(sessionCookie, true);

  let companyId = decoded['companyId'] as string | undefined;
  let companyRole = decoded['companyRole'] as string | undefined;
  let platformRole = decoded['platformRole'] as string | undefined;

  // Fallback: If claims are missing in token claims, query user profile from Firestore
  if (!companyId || !platformRole) {
    const db = getAdminFirestore();
    const userDoc = await db.collection('users').doc(decoded.uid).get();
    if (userDoc.exists) {
      const userData = userDoc.data();
      if (!companyId) companyId = userData?.companyId;
      if (!companyRole) companyRole = userData?.companyRole;
      if (!platformRole) platformRole = userData?.platformRole;
    }
  }

  try {
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'strict',
      maxAge: SESSION_DURATION_MS / 1000,
      path: '/',
    });
  } catch {
    // If called in context where cookies() cannot be directly mutated, caller sets response.cookies
  }

  return { sessionCookie, decoded, companyId, companyRole, platformRole };
}

/**
 * Verifies the current session cookie and returns the decoded payload.
 * Returns null if the cookie is missing, expired, or revoked.
 */
export async function verifySession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const cookie = cookieStore.get(SESSION_COOKIE_NAME);
    if (!cookie) return null;

    const auth = getAdminAuth();
    const decoded = await auth.verifySessionCookie(cookie.value, true /* checkRevoked */);

    let companyId = decoded['companyId'] as string | undefined;
    let companyRole = decoded['companyRole'] as string | undefined;
    let platformRole = decoded['platformRole'] as string | undefined;

    // Fallback: Check Firestore /users/{uid} document if not in cookie claims
    if (!companyId || !platformRole) {
      const db = getAdminFirestore();
      const userDoc = await db.collection('users').doc(decoded.uid).get();
      if (userDoc.exists) {
        const userData = userDoc.data();
        if (!companyId) companyId = userData?.companyId;
        if (!companyRole) companyRole = userData?.companyRole;
        if (!platformRole) platformRole = userData?.platformRole;
      }
    }

    return {
      uid: decoded.uid,
      email: decoded.email,
      platformRole: platformRole ?? 'consumer',
      companyId,
      companyRole,
    };
  } catch {
    return null;
  }
}

/**
 * Revokes the session cookie both server-side (Firebase) and in the browser.
 */
export async function revokeSession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const cookie = cookieStore.get(SESSION_COOKIE_NAME);
    if (cookie) {
      const auth = getAdminAuth();
      const decoded = await auth.verifySessionCookie(cookie.value).catch(() => null);
      if (decoded) {
        await auth.revokeRefreshTokens(decoded.uid);
      }
    }
  } finally {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
  }
}
