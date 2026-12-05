import { NextRequest, NextResponse } from 'next/server';
import { listSuspiciousReports } from '@/services/reports.service';
import { verifySession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/types/roles';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthenticated: Valid session required' }, { status: 401 });
    }
    if (!isAdmin(session.platformRole as any)) {
      return NextResponse.json({ error: 'Unauthorized: Admin role required' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const limitParam = searchParams.get('limit');
    const limit = limitParam ? parseInt(limitParam, 10) : undefined;
    const status = searchParams.get('status') || undefined;

    const reports = await listSuspiciousReports({
      ...(limit !== undefined ? { limit } : {}),
      ...(status ? { status } : {}),
    });
    return NextResponse.json({ success: true, reports, total: reports.length });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve suspicious reports';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
