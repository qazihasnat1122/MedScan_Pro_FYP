import { NextRequest, NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth/session';
import { listBatchSubmissions, reviewBatchSubmission, listOfficialBatches } from '@/services/batch-submission.service';
import { getAdminFirestore } from '@/lib/firebase/admin';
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

    const db = getAdminFirestore();

    const [submissions, active, medicinesSnap, medicineSubmissionsSnap, companiesSnap] = await Promise.all([
      listBatchSubmissions({
        ...(status ? { status } : {}),
        ...(companyId ? { companyId } : {}),
      }),
      listOfficialBatches(),
      db.collection('medicines').get(),
      db.collection('medicine_submissions').get(),
      db.collection('companies').get(),
    ]);

    const medMap = new Map<string, string>();
    medicinesSnap.docs.forEach((doc) => {
      const d = doc.data();
      medMap.set(doc.id, d.medicineName || d.brandName || doc.id);
    });
    medicineSubmissionsSnap.docs.forEach((doc) => {
      const d = doc.data();
      if (!medMap.has(doc.id)) {
        medMap.set(doc.id, d.medicineName || d.brandName || doc.id);
      }
    });

    const compMap = new Map<string, string>();
    companiesSnap.docs.forEach((doc) => {
      const d = doc.data();
      compMap.set(doc.id, d.companyName || doc.id);
    });

    const enrichedSubmissions = submissions.map((s) => ({
      ...s,
      medicineName: (s as any).medicineName || medMap.get(s.medicineId) || s.medicineId || 'Registered Formulation',
      companyName: compMap.get(s.companyId) || compMap.get(s.manufacturerId) || 'Registered Manufacturer',
    }));

    const enrichedActive = active.map((b) => ({
      ...b,
      medicineName: (b as any).medicineName || medMap.get(b.medicineId) || b.medicineId || 'Approved Formulation',
      companyName: compMap.get(b.manufacturerId) || 'Approved Manufacturer',
    }));

    return NextResponse.json({ submissions: enrichedSubmissions, active: enrichedActive });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve batches';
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

    const reviewed = await reviewBatchSubmission({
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
