import { NextRequest, NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth/session';
import { listBatchSubmissions, listOfficialBatches } from '@/services/batch-submission.service';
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
      return NextResponse.json({ error: 'User is not associated with a company.' }, { status: 403 });
    }

    const db = getAdminFirestore();
    const [active, submissions, medicinesSnap, medicineSubmissionsSnap] = await Promise.all([
      listOfficialBatches({ manufacturerId: companyId }),
      listBatchSubmissions({ companyId }),
      db.collection('medicines').get(),
      db.collection('medicine_submissions').get(),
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

    const formattedSubmissions = submissions.map((s) => ({
      id: s.id,
      batchNumber: s.batchNumber,
      medicineId: s.medicineId,
      medicineName: medMap.get(s.medicineId) || s.medicineId || 'Registered Formulation',
      manufacturingDate: s.manufacturingDate?.slice(0, 10) || '',
      expiryDate: s.expiryDate?.slice(0, 10) || '',
      identifiersCount: s.identifiers?.length || 0,
      status: s.status, // 'pending' | 'approved' | 'rejected'
      submittedAt: s.createdAt?.slice(0, 10) || '',
      isSubmission: true,
      rejectionReason: s.rejectionReason,
    }));

    const formattedActive = active.map((b) => ({
      id: b.id,
      batchNumber: b.batchNumber,
      medicineId: b.medicineId,
      medicineName: medMap.get(b.medicineId) || b.medicineId || 'Approved Formulation',
      manufacturingDate: b.manufacturingDate?.slice(0, 10) || '',
      expiryDate: b.expiryDate?.slice(0, 10) || '',
      identifiersCount: b.identifiers?.length || 0,
      status: b.status, // 'active' | 'recalled' | 'expired'
      submittedAt: b.createdAt?.slice(0, 10) || '',
      isSubmission: false,
    }));

    const activeIds = new Set(formattedActive.map((b) => b.id));
    const pendingAndRejected = formattedSubmissions.filter((s) => s.status !== 'approved' || !activeIds.has(s.id));

    const all = [...pendingAndRejected, ...formattedActive];

    return NextResponse.json({
      success: true,
      batches: all,
      active: formattedActive,
      submissions: formattedSubmissions,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve company batches';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
