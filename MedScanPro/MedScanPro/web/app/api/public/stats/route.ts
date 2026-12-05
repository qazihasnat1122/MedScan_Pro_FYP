import { NextResponse } from 'next/server';
import { getAdminFirestore } from '@/lib/firebase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = getAdminFirestore();

    const [medsSnap, batchesSnap, companiesSnap, alertsSnap] = await Promise.all([
      db.collection('medicines').get(),
      db.collection('batches').get(),
      db.collection('companies').get(),
      db.collection('alerts').get(),
    ]);

    const totalMedicines = medsSnap.docs.length;
    let verifiedRegistryMedicines = 0;
    let referenceFormularyMedicines = 0;

    medsSnap.docs.forEach((d) => {
      const data = d.data();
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

    const approvedMedicines = medsSnap.docs.filter((d) => d.data().status === 'approved').length;
    const totalBatches = batchesSnap.docs.length;
    const activeBatches = batchesSnap.docs.filter((d) => d.data().status === 'active').length;
    const recalledBatches = batchesSnap.docs.filter((d) => d.data().status === 'recalled').length;
    const registeredCompanies = companiesSnap.docs.filter((d) => d.data().status === 'approved').length;
    const activeAlerts = alertsSnap.docs.length;

    let totalIdentifiers = 0;
    batchesSnap.docs.forEach((d) => {
      const data = d.data();
      if (Array.isArray(data.identifiers)) {
        totalIdentifiers += data.identifiers.length;
      }
    });

    return NextResponse.json({
      success: true,
      stats: {
        totalMedicines,
        verifiedRegistryMedicines,
        referenceFormularyMedicines,
        approvedMedicines,
        totalBatches,
        activeBatches,
        recalledBatches,
        registeredCompanies,
        activeAlerts,
        totalIdentifiers,
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to retrieve stats',
        stats: {
          totalMedicines: 0,
          verifiedRegistryMedicines: 0,
          referenceFormularyMedicines: 0,
          approvedMedicines: 0,
          totalBatches: 0,
          activeBatches: 0,
          recalledBatches: 0,
          registeredCompanies: 0,
          activeAlerts: 0,
          totalIdentifiers: 0,
        },
      },
      { status: 500 }
    );
  }
}
