import React from 'react';
import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/types/roles';
import CompanyShell from './CompanyShell';

export const dynamic = 'force-dynamic';

/**
 * Server-side guard: verifies the session cookie (not just its presence) and
 * restricts the company workspace to company users (admins may inspect it).
 */
export default async function CompanyPortalLayout({ children }: { children: React.ReactNode }) {
  const session = await verifySession();
  if (!session) {
    redirect('/api/auth/stale');
  }
  const isCompanyUser = session.platformRole === 'company_user';
  if (!isCompanyUser && !isAdmin(session.platformRole as any)) {
    redirect('/');
  }
  return <CompanyShell>{children}</CompanyShell>;
}
