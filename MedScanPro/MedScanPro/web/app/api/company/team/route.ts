import { NextRequest, NextResponse } from 'next/server';
import { listCompanyMembers, addCompanyMember } from '@/services/membership.service';
import { verifySession } from '@/lib/auth/session';
import { getAdminFirestore } from '@/lib/firebase/admin';

export async function GET(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let companyId = session.companyId;
    if (session.platformRole === 'admin' || session.platformRole === 'super_admin') {
      const { searchParams } = new URL(request.url);
      companyId = searchParams.get('companyId') || companyId;
    }

    if (!companyId) {
      return NextResponse.json({ error: 'No associated company. Provide ?companyId= parameter for administrative views.' }, { status: 403 });
    }

    const db = getAdminFirestore();
    const [members, usersSnap] = await Promise.all([
      listCompanyMembers(companyId),
      db.collection('users').get(),
    ]);

    const userMap = new Map<string, any>();
    usersSnap.docs.forEach((doc) => {
      userMap.set(doc.id, doc.data());
    });

    const enriched = members.map((m) => {
      const u = userMap.get(m.uid);
      return {
        id: m.uid,
        name: u?.displayName || u?.email?.split('@')[0] || 'Team Officer',
        email: u?.email || `${m.uid}@company.local`,
        role: m.companyRole,
        joinedAt: m.joinedAt?.slice(0, 10) || '',
        status: 'Active',
      };
    });

    return NextResponse.json({ success: true, members: enriched });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve team';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
