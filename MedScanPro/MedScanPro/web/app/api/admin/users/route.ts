import { NextResponse } from 'next/server';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { verifySession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/types/roles';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || !isAdmin(session.platformRole as any)) {
      return NextResponse.json({ error: 'Unauthorized: Admin role required' }, { status: 403 });
    }

    const db = getAdminFirestore();
    const usersSnap = await db.collection('users').get();

    const users = usersSnap.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        name: d.displayName || d.email?.split('@')[0] || 'User',
        email: d.email || '',
        platformRole: d.platformRole || 'consumer',
        company: d.companyId || 'System Regulatory',
        status: 'Active',
        createdAt: d.createdAt?.slice(0, 10) || '',
      };
    });

    return NextResponse.json({ success: true, users });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve users';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
