import { NextRequest, NextResponse } from 'next/server';
import { selfRegisterCompany } from '@/services/company.service';
import { ZodError } from 'zod';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const result = await selfRegisterCompany(body);

    return NextResponse.json(
      {
        success: true,
        company: result,
        message: 'Company registration submitted successfully. Application is pending regulatory review.',
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    if (err instanceof ZodError) {
      const fieldErrors: Record<string, string> = {};
      err.errors.forEach((e) => {
        const field = e.path.join('.');
        if (field && !fieldErrors[field]) {
          fieldErrors[field] = e.message;
        }
      });
      const firstMessage = err.errors[0]?.message || 'Validation failed';
      return NextResponse.json(
        {
          error: firstMessage,
          details: fieldErrors,
        },
        { status: 400 }
      );
    }

    const message = err instanceof Error ? err.message : 'Registration failed. Please verify your details.';
    const isConflict = message.includes('already exists') || message.includes('already registered');

    return NextResponse.json(
      { error: message },
      { status: isConflict ? 409 : 400 }
    );
  }
}
