import { NextRequest, NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth/session';
import { listMedicineSubmissions, listOfficialMedicines } from '@/services/medicine-submission.service';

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

    const [approved, submissions] = await Promise.all([
      listOfficialMedicines({ companyId }),
      listMedicineSubmissions({ companyId }),
    ]);

    // Format a unified view for the frontend table
    const formattedSubmissions = submissions.map((s) => ({
      id: s.id,
      medicineName: s.medicineName,
      genericName: s.genericName,
      brandName: s.brandName,
      dosageForm: s.dosageForm,
      strength: s.strength,
      referencePrice: s.referencePrice,
      status: s.status, // 'pending' | 'approved' | 'rejected'
      submittedAt: s.createdAt?.slice(0, 10) || new Date().toISOString().slice(0, 10),
      isSubmission: true,
      rejectionReason: s.rejectionReason,
    }));

    const formattedApproved = approved.map((m) => ({
      id: m.id,
      medicineName: m.medicineName,
      genericName: m.genericName,
      brandName: m.brandName,
      dosageForm: m.dosageForm,
      strength: m.strength,
      referencePrice: m.referencePrice,
      status: 'approved',
      submittedAt: m.createdAt?.slice(0, 10) || new Date().toISOString().slice(0, 10),
      isSubmission: false,
    }));

    // Merge submissions and catalog medicines (avoid duplicates if an approved submission exists)
    const approvedIds = new Set(formattedApproved.map((m) => m.id));
    const pendingAndRejected = formattedSubmissions.filter((s) => s.status !== 'approved' || !approvedIds.has(s.id));

    const all = [...pendingAndRejected, ...formattedApproved];

    return NextResponse.json({
      success: true,
      companyId,
      medicines: all,
      approved: formattedApproved,
      submissions: formattedSubmissions,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve company medicines';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
