import { NextRequest, NextResponse } from 'next/server';
import { registerCompany, getCompany } from '@/services/company.service';
import { verifySession } from '@/lib/auth/session';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const companyId = session.companyId;
    if (!companyId) {
      return NextResponse.json({ error: 'No associated company found in authenticated session.' }, { status: 404 });
    }
    const company = await getCompany(companyId);
    return NextResponse.json({ success: true, company });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve company profile';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized: valid session required' }, { status: 401 });
    }

    const body = await request.json();
    const company = await registerCompany({
      input: body,
      ownerUid: session.uid,
    });

    return NextResponse.json({ success: true, company }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Registration failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

