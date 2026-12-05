import { NextRequest, NextResponse } from 'next/server';
import { listAuditLogs } from '@/services/audit.service';
import { verifySession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/types/roles';

export async function GET(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session || !isAdmin(session.platformRole as any)) {
      return NextResponse.json({ error: 'Unauthorized: Admin role required' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action') || undefined;
    const actorUid = searchParams.get('actorUid') || undefined;

    const logs = await listAuditLogs({
      ...(action ? { action } : {}),
      ...(actorUid ? { actorUid } : {}),
      limit: 100,
    });
    return NextResponse.json({ success: true, logs });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve audit logs';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
