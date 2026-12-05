import { redirect } from 'next/navigation';
import { verifySession } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await verifySession();
  if (!session) {
    redirect('/api/auth/stale');
  }

  if (session.platformRole === 'admin' || session.platformRole === 'super_admin') {
    redirect('/admin');
  }

  if (session.platformRole === 'company_user') {
    redirect('/company/dashboard');
  }

  redirect('/');
}
