import { NextRequest, NextResponse } from 'next/server';
import { requestRecall, listRecallRequests, executeRecall } from '@/services/alert-recall.service';
import { getCompany } from '@/services/company.service';
import { verifySession } from '@/lib/auth/session';
import { getAdminFirestore } from '@/lib/firebase/admin';
import { isAdmin } from '@/lib/types/roles';

export async function GET(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized: Session missing.' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;
    let companyId = searchParams.get('companyId') || undefined;

    if (!isAdmin(session.platformRole as any)) {
      companyId = session.companyId;
    }

    const db = getAdminFirestore();
    const [recalls, batchesSnap, medicinesSnap, companiesSnap] = await Promise.all([
      listRecallRequests({
        ...(status ? { status } : {}),
        ...(companyId ? { companyId } : {}),
      }),
      db.collection('batches').get(),
      db.collection('medicines').get(),
      db.collection('companies').get(),
    ]);

    const batchMap = new Map<string, any>();
    batchesSnap.docs.forEach((doc) => {
      batchMap.set(doc.id, doc.data());
    });

    const medMap = new Map<string, string>();
    medicinesSnap.docs.forEach((doc) => {
      const d = doc.data();
      medMap.set(doc.id, d.medicineName || d.brandName || doc.id);
    });

    const compMap = new Map<string, string>();
    companiesSnap.docs.forEach((doc) => {
      const d = doc.data();
      compMap.set(doc.id, d.companyName || doc.id);
    });

    const enriched = recalls.map((r) => {
      const b = batchMap.get(r.batchId);
      const medicineId = r.medicineId || b?.medicineId;
      return {
        ...r,
        batchNumber: b?.batchNumber || r.batchId,
        medicineName: medMap.get(medicineId) || 'Registered Medicine',
        companyName: compMap.get(r.companyId) || 'Licensed Manufacturer',
      };
    });

    return NextResponse.json({ success: true, recalls: enriched });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve recall requests';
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
    const { recallRequestId, action, reason } = body;

    if (!recallRequestId || !action) {
      return NextResponse.json({ error: 'Missing recallRequestId or action' }, { status: 400 });
    }

    const executed = await executeRecall({
      recallRequestId,
      adminUid: session.uid,
      adminRole: session.platformRole as 'admin' | 'super_admin',
      input: {
        action,
        ...(reason ? { rejectionReason: reason } : {}),
      },
    });

    return NextResponse.json({ success: true, recall: executed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Recall execution failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized: Session missing or expired.' }, { status: 401 });
    }

    const body = await request.json();
    const { companyId: clientSuppliedCompanyId, ...recallData } = body;

    // Derive company ID based on authenticated role
    let effectiveCompanyId: string | undefined;

    if (session.platformRole === 'admin' || session.platformRole === 'super_admin') {
      effectiveCompanyId = clientSuppliedCompanyId || session.companyId;
      if (!effectiveCompanyId) {
        return NextResponse.json(
          { error: 'Bad Request: Explicit companyId context is required for administrative recall requests.' },
          { status: 400 }
        );
      }
    } else if (session.platformRole === 'company_user') {
      effectiveCompanyId = session.companyId;

      if (!effectiveCompanyId) {
        return NextResponse.json(
          { error: 'Forbidden: Your user account is not associated with an approved pharmaceutical company.' },
          { status: 403 }
        );
      }

      // Multi-tenant protection
      if (clientSuppliedCompanyId && clientSuppliedCompanyId !== effectiveCompanyId) {
        return NextResponse.json(
          { error: 'Forbidden: Multi-tenant violation. You cannot submit records for another company.' },
          { status: 403 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'Forbidden: Insufficient privileges to submit recall requests.' },
        { status: 403 }
      );
    }

    if (!effectiveCompanyId) {
      return NextResponse.json({ error: 'Missing companyId for submission.' }, { status: 400 });
    }

    const company = await getCompany(effectiveCompanyId);
    if (!company) {
      return NextResponse.json(
        { error: `Company "${effectiveCompanyId}" does not exist in regulatory records.` },
        { status: 400 }
      );
    }

    if (company.status !== 'approved') {
      return NextResponse.json(
        { error: `Company "${company.companyName}" is currently "${company.status}". Only approved companies can submit recalls.` },
        { status: 403 }
      );
    }

    const recall = await requestRecall({
      companyId: effectiveCompanyId,
      actorUid: session.uid,
      input: recallData,
    });

    return NextResponse.json({ success: true, recall }, { status: 201 });
  } catch (err: unknown) {
    let message = 'Recall submission failed.';
    if (err instanceof Error) {
      try {
        const parsed = JSON.parse(err.message);
        if (Array.isArray(parsed) && parsed[0]?.message) {
          message = parsed.map((p) => `${p.path?.length ? p.path.join('.') + ': ' : ''}${p.message}`).join('; ');
        } else {
          message = err.message;
        }
      } catch {
        message = err.message;
      }
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
