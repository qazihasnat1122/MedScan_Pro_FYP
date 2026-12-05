import { NextRequest, NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth/session';
import { updateCompanyStatus, listCompanies } from '@/services/company.service';
import { isAdmin } from '@/lib/types/roles';

export async function GET(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session || !isAdmin(session.platformRole as any)) {
      return NextResponse.json({ error: 'Unauthorized: Admin role required' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;

    const companies = await listCompanies(status);
    return NextResponse.json({ companies });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve companies';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session || !isAdmin(session.platformRole as any)) {
      return NextResponse.json({ error: 'Unauthorized: Admin role required' }, { status: 403 });
    }

    const body = await request.json();
    const { companyId, status, reason } = body;

    if (!companyId || !status) {
      return NextResponse.json({ error: 'Missing companyId or status' }, { status: 400 });
    }

    const updated = await updateCompanyStatus({
      companyId,
      adminUid: session.uid,
      adminRole: session.platformRole as 'admin' | 'super_admin',
      input: { status, reason },
    });

    return NextResponse.json({ success: true, company: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Status update failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
