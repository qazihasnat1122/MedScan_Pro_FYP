import { NextRequest, NextResponse } from 'next/server';
import { getAdminAuth } from '@/lib/firebase/admin';

export const dynamic = 'force-dynamic';

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
};

const EXTRACTION_SYSTEM_PROMPT = `You are a clinical prescription text extractor for a medication safety app.
Your ONLY task is to extract visible prescription text and structured medication fields from the provided prescription image or PDF document.

STRICT SAFETY RULES:
1. Extract ONLY what is visibly written on the prescription. Do NOT diagnose conditions, recommend treatments, check drug interactions, or provide medical advice.
2. NEVER invent, guess, or assume medicine names, strengths, dosages, routes, frequencies, clock times, durations, quantities, or dates.
3. If any field is illegible, missing, cut off, or uncertain, leave its value as an empty string "" (or null for numeric/boolean fields) and set "confidence" to "low" (or "medium" if partially legible) and add the field name to "uncertainFields".
4. Ignore hospital logos, doctor degrees/qualifications, clinic phone numbers, and promotional footers when building the medicines list.

Return strictly valid JSON matching this schema:
{
  "rawText": "Full visible prescription text transcribed faithfully",
  "prescriptionDate": "Visible date on prescription or empty string",
  "medicines": [
    {
      "medicineName": "Generic or main written medicine name, or empty string if illegible",
      "brand": "Brand name if explicitly written, else empty string",
      "strength": "Visible strength e.g. 500mg, or empty string if missing/unclear",
      "dosageInstructions": "Visible dose instruction e.g. 1 tablet, 5ml, or empty string",
      "route": "Visible route/form e.g. Oral, Tablet, Capsule, Syrup, Topical, or empty string",
      "frequency": "Visible frequency exactly as written e.g. Twice daily, 1-0-1, PRN / as needed, or empty string",
      "timing": "Visible meal/timing note e.g. After meal, Before breakfast, or empty string",
      "duration": "Visible duration as written e.g. 5 days, 2 weeks, or empty string",
      "durationDays": null,
      "quantity": "Visible total quantity to dispense e.g. 10 tablets, 1 bottle, or empty string",
      "specialInstructions": "Any special note, tapering instruction, or warning written on the prescription, or empty string",
      "confidence": "high | medium | low",
      "uncertainFields": ["strength", "frequency"]
    }
  ]
}`;

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function GET() {
  const apiKey = (process.env['GEMINI_API_KEY'] || '').trim();
  return NextResponse.json(
    {
      status: 'ready',
      service: 'prescription-extraction',
      aiConfigured: apiKey.length > 0,
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    }
  );
}

export async function POST(req: NextRequest) {
  // 1. Verify Authorization Header
  const authHeader = req.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return NextResponse.json(
      { error: 'Unauthorized: Missing Firebase Authentication Bearer token.' },
      { status: 401, headers: CORS_HEADERS }
    );
  }

  const idToken = authHeader.substring('Bearer '.length).trim();
  if (!idToken) {
    return NextResponse.json(
      { error: 'Unauthorized: Empty Firebase Authentication Bearer token.' },
      { status: 401, headers: CORS_HEADERS }
    );
  }

  // In production, strictly verify token. In local emulator/dev, verify if possible or allow demo tokens.
  const isLocalDev =
    process.env['NODE_ENV'] !== 'production' ||
    process.env['USE_FIREBASE_EMULATOR'] === 'true' ||
    Boolean(process.env['FIRESTORE_EMULATOR_HOST']);

  try {
    const auth = getAdminAuth();
    await auth.verifyIdToken(idToken);
  } catch (authErr: unknown) {
    // If local dev/emulator with mock test token, allow for testing only if token is non-empty
    if (!isLocalDev || idToken.length < 5) {
      return NextResponse.json(
        { error: 'Unauthorized: Invalid or expired Firebase Authentication token.' },
        { status: 401, headers: CORS_HEADERS }
      );
    }
  }

  // 2. Parse & Validate Request Body
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request payload.' },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  const { mimeType, base64Data, additionalPagesBase64 } = body || {};
  if (!mimeType || !base64Data || typeof base64Data !== 'string') {
    return NextResponse.json(
      { error: "Invalid request: 'mimeType' and 'base64Data' are required." },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  // Max payload size check: ~15MB base64
  if (base64Data.length > 20 * 1024 * 1024) {
    return NextResponse.json(
      { error: 'File size exceeds maximum allowed upload limit (15 MB).' },
      { status: 413, headers: CORS_HEADERS }
    );
  }

  const allowedMimeTypes = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
  ]);
  if (!allowedMimeTypes.has(mimeType)) {
    return NextResponse.json(
      { error: `Unsupported file type '${mimeType}'. Supported types: JPEG, PNG, WEBP, PDF.` },
      { status: 400, headers: CORS_HEADERS }
    );
  }

  // 3. Verify Server-Side GEMINI_API_KEY
  const apiKey = (process.env['GEMINI_API_KEY'] || '').trim();
  if (!apiKey) {
    // Strictly adhere to anti-fabrication: report AI as unconfigured and direct to OCR
    return NextResponse.json(
      {
        error:
          'Local AI extraction requires a configured GEMINI_API_KEY in the backend. Please use the On-Device OCR fallback or configure GEMINI_API_KEY in web/.env.local.',
        isSetupError: true,
        aiConfigured: false,
      },
      { status: 503, headers: CORS_HEADERS }
    );
  }

  // 4. Construct Gemini multimodal payload (NEVER logging image bytes or text)
  try {
    const systemPromptPart = { text: EXTRACTION_SYSTEM_PROMPT };
    const userParts: any[] = [
      {
        text: 'Extract all visible prescription text and structured medication fields from this prescription document. Return strictly valid JSON.',
      },
      {
        inlineData: {
          mimeType,
          data: base64Data,
        },
      },
    ];

    if (Array.isArray(additionalPagesBase64)) {
      for (const pageB64 of additionalPagesBase64.slice(0, 4)) {
        if (typeof pageB64 === 'string' && pageB64.length > 0) {
          userParts.push({
            inlineData: {
              mimeType: 'image/png',
              data: pageB64,
            },
          });
        }
      }
    }

    const RETIRED_MODELS = new Set([
      'gemini-1.0-pro',
      'gemini-1.5-pro',
      'gemini-1.5-flash',
      'gemini-1.5-flash-001',
      'gemini-1.5-flash-002',
      'gemini-1.5-flash-8b',
      'gemini-2.0-flash',
      'gemini-2.0-flash-001',
      'gemini-2.0-flash-exp',
      'gemini-3.8-flash',
    ]);

    const envModel = (process.env['GEMINI_MODEL'] || '').trim();
    if (envModel && RETIRED_MODELS.has(envModel)) {
      console.warn(`[Prescription AI] Configured GEMINI_MODEL '${envModel}' is not supported or retired. Defaulting to 'gemini-3.5-flash-lite'.`);
    }

    const configuredModel = envModel && !RETIRED_MODELS.has(envModel) ? envModel : 'gemini-3.5-flash-lite';
    const candidateModels = [
      configuredModel,
      'gemini-3.5-flash-lite',
      'gemini-3.6-flash',
    ].filter((m, idx, arr) => Boolean(m) && !RETIRED_MODELS.has(m) && arr.indexOf(m) === idx);

    const geminiBaseUrl = (process.env['GEMINI_API_BASE_URL'] || 'https://generativelanguage.googleapis.com').replace(/\/+$/, '');
    let geminiPayload: any = null;
    let lastStatus = 502;
    let lastErrorDetail = '';
    const requestStartTime = Date.now();
    const OVERALL_TIMEOUT_MS = 50_000;
    const PER_MODEL_TIMEOUT_MS = 25_000;

    for (const modelName of candidateModels) {
      const timeSpent = Date.now() - requestStartTime;
      const remainingBudget = OVERALL_TIMEOUT_MS - timeSpent;
      if (remainingBudget < 5_000) {
        console.warn(`[Prescription AI] Overall timeout budget exhausted (${timeSpent}ms elapsed). Breaking model fallback chain.`);
        lastStatus = 504;
        break;
      }

      const attemptTimeoutMs = Math.min(PER_MODEL_TIMEOUT_MS, remainingBudget);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), attemptTimeoutMs);

      try {
        const attemptStart = Date.now();
        console.log(`[Prescription AI] Calling model '${modelName}' (timeout: ${attemptTimeoutMs}ms, overall remaining: ${remainingBudget}ms)...`);
        const geminiUrl = `${geminiBaseUrl}/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        const geminiRes = await fetch(geminiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [systemPromptPart],
            },
            contents: [{ role: 'user', parts: userParts }],
            generationConfig: {
              temperature: 0.0,
              responseMimeType: 'application/json',
            },
          }),
          signal: controller.signal,
        });

        const attemptDuration = Date.now() - attemptStart;
        lastStatus = geminiRes.status;

        if (geminiRes.ok) {
          geminiPayload = await geminiRes.json();
          console.log(`[Prescription AI] Model '${modelName}' succeeded in ${attemptDuration}ms.`);
          break;
        }

        try {
          const errJson = await geminiRes.json();
          lastErrorDetail = errJson?.error?.message || errJson?.error?.status || '';
        } catch {
          lastErrorDetail = '';
        }

        console.warn(`[Prescription AI] Model '${modelName}' returned HTTP ${geminiRes.status} in ${attemptDuration}ms.${lastErrorDetail ? ` Upstream message: ${lastErrorDetail}` : ''}`);

        // If API key is rejected/forbidden, fail immediately
        if (lastStatus === 403) {
          break;
        }
        // For 404 (model retired), 400 (model-specific param), 429 (rate limit), or 503 (high demand), try next model
      } catch (fetchErr: any) {
        const isAbort = fetchErr?.name === 'AbortError' || controller.signal.aborted;
        console.warn(`[Prescription AI] Model '${modelName}' failed: ${isAbort ? `Timeout (${attemptTimeoutMs}ms) exceeded` : (fetchErr?.message || fetchErr)}`);
        if (isAbort) {
          lastStatus = 504;
        }
      } finally {
        clearTimeout(timeoutId);
      }
    }

    if (!geminiPayload) {
      if (lastStatus === 429) {
        return NextResponse.json(
          {
            error: 'AI extraction service is currently rate limited (HTTP 429). Please wait a moment or use On-Device OCR.',
            statusCode: 429,
          },
          { status: 429, headers: CORS_HEADERS }
        );
      }
      if (lastStatus === 503) {
        return NextResponse.json(
          {
            error: 'AI extraction service is temporarily overloaded (HTTP 503). Please use On-Device OCR or try again shortly.',
            statusCode: 503,
          },
          { status: 503, headers: CORS_HEADERS }
        );
      }
      if (lastStatus === 504) {
        return NextResponse.json(
          {
            error: 'Prescription extraction timed out on the upstream service. Please retry or use On-Device OCR.',
            statusCode: 504,
          },
          { status: 504, headers: CORS_HEADERS }
        );
      }
      if (lastStatus === 404) {
        return NextResponse.json(
          {
            error: 'Configured AI models are currently unavailable (HTTP 404). Please use On-Device OCR or update GEMINI_MODEL.',
            statusCode: 502,
          },
          { status: 502, headers: CORS_HEADERS }
        );
      }
      if (lastStatus === 400) {
        return NextResponse.json(
          {
            error: `AI request format was rejected by the upstream model (HTTP 400). Please use On-Device OCR or manual review.${lastErrorDetail ? ` (${lastErrorDetail})` : ''}`,
            statusCode: 400,
          },
          { status: 400, headers: CORS_HEADERS }
        );
      }
      if (lastStatus === 403) {
        return NextResponse.json(
          {
            error: 'Invalid AI credentials or request configuration (HTTP 403). Please verify GEMINI_API_KEY in web/.env.local or use On-Device OCR.',
            statusCode: 502,
          },
          { status: 502, headers: CORS_HEADERS }
        );
      }

      return NextResponse.json(
        {
          error: `Upstream AI extraction service returned HTTP ${lastStatus}. Please try again or use On-Device OCR.`,
          statusCode: lastStatus,
        },
        { status: 502, headers: CORS_HEADERS }
      );
    }

    const rawJsonText =
      geminiPayload?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (!rawJsonText || typeof rawJsonText !== 'string' || rawJsonText.trim().length === 0) {
      return NextResponse.json(
        { error: 'No readable prescription content could be extracted from the document.' },
        { status: 422, headers: CORS_HEADERS }
      );
    }

    let cleanedJson = rawJsonText.trim();
    if (cleanedJson.startsWith('```')) {
      cleanedJson = cleanedJson.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    }

    let parsed: any;
    try {
      parsed = JSON.parse(cleanedJson);
    } catch {
      const firstBrace = cleanedJson.indexOf('{');
      const lastBrace = cleanedJson.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        try {
          parsed = JSON.parse(cleanedJson.substring(firstBrace, lastBrace + 1));
        } catch {
          // malformed
        }
      }
    }

    if (!parsed || typeof parsed !== 'object') {
      return NextResponse.json(
        { error: 'AI service returned malformed structured output. Please use On-Device OCR or manual review.' },
        { status: 502, headers: CORS_HEADERS }
      );
    }

    const rawMedicines = Array.isArray(parsed.medicines) ? parsed.medicines : [];
    console.log(`[Prescription AI] Successfully extracted ${rawMedicines.length} medicine items in ${Date.now() - requestStartTime}ms.`);

    return NextResponse.json(
      {
        rawText: typeof parsed.rawText === 'string' ? parsed.rawText : '',
        prescriptionDate:
          typeof parsed.prescriptionDate === 'string' ? parsed.prescriptionDate : '',
        medicines: rawMedicines,
      },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: 'Prescription extraction failed due to an internal server error.' },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
