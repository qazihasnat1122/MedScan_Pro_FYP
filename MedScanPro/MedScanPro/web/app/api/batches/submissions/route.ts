import { NextRequest, NextResponse } from 'next/server';
import { submitBatch } from '@/services/batch-submission.service';
import { getCompany } from '@/services/company.service';
import { verifySession } from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized: Session missing or expired.' }, { status: 401 });
    }

    const body = await request.json();
    const { companyId: clientSuppliedCompanyId, ...batchData } = body;

    // Derive company ID based on authenticated role
    let effectiveCompanyId: string | undefined;

    if (session.platformRole === 'admin' || session.platformRole === 'super_admin') {
      effectiveCompanyId = clientSuppliedCompanyId || session.companyId;
      if (!effectiveCompanyId) {
        return NextResponse.json(
          { error: 'Bad Request: Explicit companyId context is required for administrative batch submissions.' },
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
        { error: 'Forbidden: Insufficient privileges to submit batches.' },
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
        { error: `Company "${company.companyName}" is currently "${company.status}". Only approved companies can submit batches.` },
        { status: 403 }
      );
    }

    const inputData = { ...batchData };
    if (inputData.manufacturingDate && typeof inputData.manufacturingDate === 'string' && !inputData.manufacturingDate.includes('T')) {
      inputData.manufacturingDate = new Date(inputData.manufacturingDate).toISOString();
    }
    if (inputData.expiryDate && typeof inputData.expiryDate === 'string' && !inputData.expiryDate.includes('T')) {
      inputData.expiryDate = new Date(inputData.expiryDate).toISOString();
    }

    const submission = await submitBatch({
      companyId: effectiveCompanyId,
      actorUid: session.uid,
      input: inputData,
    });

    return NextResponse.json({ success: true, submission }, { status: 201 });
  } catch (err: unknown) {
    let message = 'Batch submission failed.';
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
