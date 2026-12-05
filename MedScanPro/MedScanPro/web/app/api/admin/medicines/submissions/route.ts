import { NextRequest, NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth/session';
import { reviewMedicineSubmission, listMedicineSubmissions } from '@/services/medicine-submission.service';
import { isAdmin } from '@/lib/types/roles';

export async function GET(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session || !isAdmin(session.platformRole as any)) {
      return NextResponse.json({ error: 'Unauthorized: Admin role required' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const companyId = searchParams.get('companyId');

    const submissions = await listMedicineSubmissions({
      ...(status ? { status } : {}),
      ...(companyId ? { companyId } : {}),
    });
    return NextResponse.json({ submissions });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve medicine submissions';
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
    const { submissionId, status, rejectionReason } = body;

    if (!submissionId || !status) {
      return NextResponse.json({ error: 'Missing submissionId or status' }, { status: 400 });
    }

    const reviewed = await reviewMedicineSubmission({
      submissionId,
      adminUid: session.uid,
      adminRole: session.platformRole as 'admin' | 'super_admin',
      input: { status, rejectionReason },
    });

    return NextResponse.json({ success: true, submission: reviewed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Review failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
