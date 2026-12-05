import { NextRequest, NextResponse } from 'next/server';
import { createAlert, listAlerts } from '@/services/alert-recall.service';
import { verifySession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/types/roles';

export async function GET() {
  try {
    const alerts = await listAlerts();
    return NextResponse.json({ success: true, alerts });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve alerts';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session || !isAdmin(session.platformRole as any)) {
      return NextResponse.json({ error: 'Unauthorized: Admin role required to broadcast alerts' }, { status: 403 });
    }

    const body = await request.json();
    const alert = await createAlert({
      adminUid: session.uid,
      adminRole: session.platformRole as 'admin' | 'super_admin',
      input: body,
    });

    return NextResponse.json({ success: true, alert }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Alert creation failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
