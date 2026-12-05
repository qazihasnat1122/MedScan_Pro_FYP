import { NextRequest, NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth/session';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { isAdmin } from '@/lib/types/roles';

export async function GET(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session || !isAdmin(session.platformRole as any)) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    const db = getAdminFirestore();

    const [
      totalCompaniesSnap,
      pendingCompaniesSnap,
      approvedCompaniesSnap,
      pendingMedsSnap,
      medsSnap,
      pendingPricesSnap,
      pendingBatchesSnap,
      activeRecallsSnap,
      recalledBatchesSnap,
      alertsSnap,
      recentAuditSnap,
    ] = await Promise.all([
      db.collection('companies').count().get(),
      db.collection('companies').where('status', '==', 'pending').count().get(),
      db.collection('companies').where('status', '==', 'approved').count().get(),
      db.collection('medicine_submissions').where('status', '==', 'pending').count().get(),
      db.collection('medicines').get(),
      db.collection('price_submissions').where('status', '==', 'pending').count().get(),
      db.collection('batch_submissions').where('status', '==', 'pending').count().get(),
      db.collection('recall_requests').where('status', '==', 'pending').count().get(),
      db.collection('batches').where('status', '==', 'recalled').count().get(),
      db.collection('alerts').count().get(),
      db.collection('audit_logs').orderBy('timestamp', 'desc').limit(6).get(),
    ]);

    let verifiedRegistryMedicines = 0;
    let referenceFormularyMedicines = 0;

    medsSnap.docs.forEach((doc) => {
      const data = doc.data();
      const isRef =
        data.catalogType === 'reference_catalog' ||
        data.isVerifiedRegistry === false ||
        Boolean(data.evidenceSource);
      if (isRef) {
        referenceFormularyMedicines++;
      } else {
        verifiedRegistryMedicines++;
      }
    });

    const recentAuditLogs = recentAuditSnap.docs.map((doc) => doc.data());

    return NextResponse.json({
      stats: {
        totalCompanies: totalCompaniesSnap.data().count,
        pendingCompanies: pendingCompaniesSnap.data().count,
        approvedCompanies: approvedCompaniesSnap.data().count,
        pendingMedicines: pendingMedsSnap.data().count,
        totalMedicines: medsSnap.docs.length,
        verifiedRegistryMedicines,
        referenceFormularyMedicines,
        approvedMedicines: medsSnap.docs.length,
        pendingPrices: pendingPricesSnap.data().count,
        pendingBatches: pendingBatchesSnap.data().count,
        activeRecalls: activeRecallsSnap.data().count,
        recalledBatches: recalledBatchesSnap.data().count,
        totalAlerts: alertsSnap.data().count,
      },
      recentAuditLogs,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch admin metrics';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
