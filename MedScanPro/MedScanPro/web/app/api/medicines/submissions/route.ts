import { NextRequest, NextResponse } from 'next/server';
import { submitMedicine } from '@/services/medicine-submission.service';
import { getCompany } from '@/services/company.service';
import { verifySession } from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized: Session missing or expired.' }, { status: 401 });
    }

    const body = await request.json();
    const { companyId: clientSuppliedCompanyId, ...medicineData } = body;

    // Derive effective companyId from server-verified identity
    let effectiveCompanyId: string | undefined;

    if (session.platformRole === 'admin' || session.platformRole === 'super_admin') {
      effectiveCompanyId = clientSuppliedCompanyId || session.companyId;
      if (!effectiveCompanyId) {
        return NextResponse.json(
          { error: 'Bad Request: Explicit companyId context is required for administrative medicine submissions.' },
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

      // Multi-tenant protection: If client attempted to pass a different companyId
      if (clientSuppliedCompanyId && clientSuppliedCompanyId !== effectiveCompanyId) {
        return NextResponse.json(
          { error: 'Forbidden: Multi-tenant violation. You cannot submit records for another company.' },
          { status: 403 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'Forbidden: Insufficient privileges to submit medicines.' },
        { status: 403 }
      );
    }

    if (!effectiveCompanyId) {
      return NextResponse.json({ error: 'Missing companyId for submission.' }, { status: 400 });
    }

    // Lookup verified company record to ensure company exists, is approved, and get registered name
    const company = await getCompany(effectiveCompanyId);
    if (!company) {
      return NextResponse.json(
        { error: `Company "${effectiveCompanyId}" does not exist in regulatory records.` },
        { status: 400 }
      );
    }

    if (company.status !== 'approved') {
      return NextResponse.json(
        { error: `Company "${company.companyName}" is currently "${company.status}". Only approved companies can submit medicines.` },
        { status: 403 }
      );
    }

    // Auto-populate companyName from verified company record if missing or placeholder
    if (!medicineData.companyName || medicineData.companyName === 'Acme Pharmaceuticals Ltd.') {
      medicineData.companyName = company.companyName;
    }

    const submission = await submitMedicine({
      companyId: effectiveCompanyId,
      actorUid: session.uid,
      input: medicineData,
    });

    return NextResponse.json({ success: true, submission }, { status: 201 });
  } catch (err: unknown) {
    let message = 'Medicine submission failed.';
    if (err instanceof Error) {
      // Parse Zod schema errors into clean, readable text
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

