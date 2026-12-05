import React from 'react';
import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/types/roles';
import AdminShell from './AdminShell';

export const dynamic = 'force-dynamic';

/**
 * Server-side guard: the Edge middleware only checks that a session cookie
 * EXISTS. Here the cookie is cryptographically verified (revocation-aware)
 * and the platform role is enforced before any admin UI is rendered.
 */
export default async function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  const session = await verifySession();
  if (!session) {
    // Invalid/expired cookie: clear it and return to the login page.
    redirect('/api/auth/stale');
  }
  if (!isAdmin(session.platformRole as any)) {
    redirect(session.platformRole === 'company_user' ? '/company/dashboard' : '/');
  }
  return <AdminShell>{children}</AdminShell>;
}
