import { NextRequest, NextResponse } from 'next/server';
import { submitPrice, listPriceSubmissions, reviewPriceSubmission } from '@/services/price-submission.service';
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
    const [submissions, medicinesSnap, companiesSnap] = await Promise.all([
      listPriceSubmissions({
        ...(status ? { status } : {}),
        ...(companyId ? { companyId } : {}),
      }),
      db.collection('medicines').get(),
      db.collection('companies').get(),
    ]);

    const medMap = new Map<string, { name: string; price: number }>();
    medicinesSnap.docs.forEach((doc) => {
      const d = doc.data();
      medMap.set(doc.id, {
        name: d.medicineName || d.brandName || doc.id,
        price: d.referencePrice || 0,
      });
    });

    const compMap = new Map<string, string>();
    companiesSnap.docs.forEach((doc) => {
      const d = doc.data();
      compMap.set(doc.id, d.companyName || doc.id);
    });

    const enriched = submissions.map((sub) => {
      const med = medMap.get(sub.medicineId);
      return {
        ...sub,
        medicineName: med?.name || sub.medicineId,
        currentPrice: med?.price || 0,
        companyName: compMap.get(sub.companyId) || 'Licensed Manufacturer',
      };
    });

    return NextResponse.json({ success: true, submissions: enriched });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve price submissions';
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

    const reviewed = await reviewPriceSubmission({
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

export async function POST(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized: Session missing or expired.' }, { status: 401 });
    }

    const body = await request.json();
    const { companyId: clientSuppliedCompanyId, ...priceData } = body;

    // Derive company ID based on authenticated role
    let effectiveCompanyId: string | undefined;

    if (session.platformRole === 'admin' || session.platformRole === 'super_admin') {
      effectiveCompanyId = clientSuppliedCompanyId || session.companyId;
      if (!effectiveCompanyId) {
        return NextResponse.json(
          { error: 'Bad Request: Explicit companyId context is required for administrative price submissions.' },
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
        { error: 'Forbidden: Insufficient privileges to submit prices.' },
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
        { error: `Company "${company.companyName}" is currently "${company.status}". Only approved companies can submit prices.` },
        { status: 403 }
      );
    }

    const submission = await submitPrice({
      companyId: effectiveCompanyId,
      actorUid: session.uid,
      input: priceData,
    });

    return NextResponse.json({ success: true, submission }, { status: 201 });
  } catch (err: unknown) {
    let message = 'Price submission failed.';
    let status = 400;

    if (err && typeof err === 'object') {
      if ('statusCode' in err && typeof (err as any).statusCode === 'number') {
        status = (err as any).statusCode;
      }
    }

    if (err instanceof Error) {
      if (err.message.includes('Forbidden') || err.message.includes('Unauthorized')) {
        status = 403;
      }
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
    return NextResponse.json({ error: message }, { status });
  }
}
