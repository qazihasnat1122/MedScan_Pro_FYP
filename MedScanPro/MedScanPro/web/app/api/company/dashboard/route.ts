import { NextRequest, NextResponse } from 'next/server';
import { verifySession } from '@/lib/auth/session';
import { getAdminFirestore } from '@/lib/firebase/admin';

export async function GET(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const queryCompanyId = searchParams.get('companyId');

    let companyId: string | undefined;

    if (session.platformRole === 'company_user') {
      companyId = session.companyId;
      if (!companyId) {
        return NextResponse.json({ error: 'Forbidden: User not associated with an approved company.' }, { status: 403 });
      }
      if (queryCompanyId && queryCompanyId !== companyId) {
        return NextResponse.json({ error: 'Forbidden: Access to another company dashboard is denied.' }, { status: 403 });
      }
    } else if (session.platformRole === 'admin' || session.platformRole === 'super_admin') {
      companyId = queryCompanyId || session.companyId;
    }

    if (!companyId) {
      return NextResponse.json({ error: 'Missing companyId. Specify ?companyId= parameter for administrative dashboard views.' }, { status: 400 });
    }

    const db = getAdminFirestore();

    // Verify user is a member of this company
    const memberSnap = await db
      .collection('companies')
      .doc(companyId)
      .collection('members')
      .doc(session.uid)
      .get();

    if (!memberSnap.exists && session.platformRole !== 'admin' && session.platformRole !== 'super_admin') {
      return NextResponse.json({ error: 'Forbidden: not a company member' }, { status: 403 });
    }

    // Run parallel count/metrics queries
    const [
      companyDoc,
      approvedMedsSnap,
      pendingMedsSnap,
      batchesSnap,
      pendingBatchesSnap,
      pendingPricesSnap,
      recallsSnap,
      recentMedsSnap,
    ] = await Promise.all([
      db.collection('companies').doc(companyId).get(),
      db.collection('medicines').where('manufacturerId', '==', companyId).count().get(),
      db.collection('medicine_submissions').where('companyId', '==', companyId).where('status', '==', 'pending').count().get(),
      db.collection('batches').where('manufacturerId', '==', companyId).count().get(),
      db.collection('batch_submissions').where('companyId', '==', companyId).where('status', '==', 'pending').count().get(),
      db.collection('price_submissions').where('companyId', '==', companyId).where('status', '==', 'pending').count().get(),
      db.collection('recall_requests').where('companyId', '==', companyId).count().get(),
      db.collection('medicine_submissions').where('companyId', '==', companyId).orderBy('createdAt', 'desc').limit(5).get(),
    ]);

    const companyData = companyDoc.exists ? companyDoc.data() : null;
    const companyName = companyData?.companyName || companyData?.name || companyData?.legalName || 'Pharmaceutical Partner';

    const recentSubmissions = recentMedsSnap.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({
      company: {
        id: companyId,
        name: companyName,
      },
      stats: {
        approvedMedicines: approvedMedsSnap.data().count,
        pendingMedicines: pendingMedsSnap.data().count,
        totalBatches: batchesSnap.data().count,
        pendingBatches: pendingBatchesSnap.data().count,
        pendingPrices: pendingPricesSnap.data().count,
        totalRecalls: recallsSnap.data().count,
      },
      recentSubmissions,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch dashboard metrics';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

