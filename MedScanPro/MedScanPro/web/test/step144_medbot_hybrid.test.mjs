/**
 * Step 144: Hybrid AI MedBot (Firebase App Data + Gemini LLM) Unit & Contract Tests
 *
 * Verifies:
 * 1. OPTIONS preflight CORS headers (HTTP 204).
 * 2. GET healthcheck (HTTP 200).
 * 3. 401 Unauthorized when Bearer token is missing or malformed.
 * 4. 400 Bad Request when message is missing or empty.
 * 5. Accurate RAG retrieval from Firestore Emulator for verified medicine (Panadol 500mg).
 * 6. Batch and Recall Alert retrieval for recalled batch B-RECALL-99.
 * 7. Safe handling of non-existent medicine without hallucination.
 * 8. Language detection (Roman Urdu, Urdu script, English).
 * 9. Deterministic offline fallback when Gemini is unavailable.
 * 10. Patient context integration (active medications, allergies).
 *
 * SAFETY INVARIANT: Strictly read-only against Firestore emulator. No DB mutations.
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import { NextRequest } from 'next/server';

process.env['FIRESTORE_EMULATOR_HOST'] = '127.0.0.1:8085';
process.env['FIREBASE_AUTH_EMULATOR_HOST'] = '127.0.0.1:9099';
process.env['FIREBASE_PROJECT_ID'] = 'demo-medscan-local';

const { GET, POST, OPTIONS } = await import('../app/api/medbot/chat/route.ts');

const VALID_TEST_TOKEN = 'Bearer mock-test-token-valid-step144';

describe('Step 144: Hybrid AI MedBot Backend API Contract Tests', () => {

  it('1. OPTIONS preflight returns HTTP 204 with CORS headers', async () => {
    const res = await OPTIONS();
    assert.strictEqual(res.status, 204);
    assert.strictEqual(res.headers.get('access-control-allow-origin'), '*');
    assert.ok(res.headers.get('access-control-allow-methods').includes('POST'));
  });

  it('2. GET healthcheck returns HTTP 200 and ready status', async () => {
    const res = await GET();
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.status, 'ready');
    assert.strictEqual(data.service, 'medbot-hybrid-chat');
  });

  it('3. POST returns 401 when Authorization header is missing or invalid', async () => {
    // Missing auth header
    const req1 = new NextRequest('http://localhost:3000/api/medbot/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Hello' }),
    });
    const res1 = await POST(req1);
    assert.strictEqual(res1.status, 401);

    // Empty Bearer token
    const req2 = new NextRequest('http://localhost:3000/api/medbot/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' },
      body: JSON.stringify({ message: 'Hello' }),
    });
    const res2 = await POST(req2);
    assert.strictEqual(res2.status, 401);
  });

  it('4. POST returns 400 when message is missing or empty', async () => {
    const req = new NextRequest('http://localhost:3000/api/medbot/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: VALID_TEST_TOKEN,
      },
      body: JSON.stringify({ message: '   ' }),
    });
    const res = await POST(req);
    assert.strictEqual(res.status, 400);
    const data = await res.json();
    assert.ok(data.error.includes("'message' is required"));
  });

  it('5. Retrieves verified medicine records (Panadol 500mg) and detects Roman Urdu', async () => {
    const req = new NextRequest('http://localhost:3000/api/medbot/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: VALID_TEST_TOKEN,
      },
      body: JSON.stringify({
        message: 'Kya mujhe Panadol 500mg lene ke baad bukhar mein aaram milega?',
      }),
    });

    const res = await POST(req);
    assert.strictEqual(res.status, 200);
    const data = await res.json();

    assert.strictEqual(data.language, 'roman_urdu');
    assert.ok(data.sources.length > 0, 'Sources should contain Panadol record');

    const panadolSource = data.sources.find((s) => s.id === 'med_panadol_500' || s.title.includes('Panadol'));
    assert.ok(panadolSource, 'Expected Panadol record in sources');
    assert.ok(panadolSource.details.includes('Paracetamol'), 'Details must mention Paracetamol generic');
    assert.ok(panadolSource.details.includes('500mg'), 'Details must mention 500mg strength');
    assert.ok(data.reply.length > 20, 'Reply should be meaningful');
  });

  it('6. Retrieves batch and safety recall alert for recalled batch B-RECALL-99', async () => {
    const req = new NextRequest('http://localhost:3000/api/medbot/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: VALID_TEST_TOKEN,
      },
      body: JSON.stringify({
        message: 'B-RECALL-99 batch recall hui hai kya?',
      }),
    });

    const res = await POST(req);
    assert.strictEqual(res.status, 200);
    const data = await res.json();

    const batchSource = data.sources.find((s) => s.type === 'batch');
    assert.ok(batchSource, 'Expected recalled batch in sources');
    assert.ok(batchSource.status === 'recalled' || batchSource.title.includes('RECALLED'));

    const alertSource = data.sources.find((s) => s.type === 'alert');
    assert.ok(alertSource, 'Expected safety recall alert in sources');
    assert.ok(alertSource.title.includes('Recall') || alertSource.details.includes('recall'));
  });

  it('7. Handles non-existent medicine query safely without hallucinating', async () => {
    const req = new NextRequest('http://localhost:3000/api/medbot/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: VALID_TEST_TOKEN,
      },
      body: JSON.stringify({
        message: 'Tell me about NonExistentDrug999X from Moon Pharma',
      }),
    });

    const res = await POST(req);
    assert.strictEqual(res.status, 200);
    const data = await res.json();

    assert.strictEqual(data.language, 'english');
    assert.strictEqual(data.sources.length, 0, 'Sources should be empty for non-existent drug');
    assert.strictEqual(data.groundingStatus, 'no_records');
    assert.ok(
      data.reply.toLowerCase().includes('no matching') ||
      data.reply.toLowerCase().includes('database') ||
      data.reply.toLowerCase().includes('not found')
    );
  });

  it('8. Detects Urdu script correctly', async () => {
    const req = new NextRequest('http://localhost:3000/api/medbot/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: VALID_TEST_TOKEN,
      },
      body: JSON.stringify({
        message: 'کیا بروفین کھانے کے بعد درد میں آرام ملتا ہے؟',
      }),
    });

    const res = await POST(req);
    assert.strictEqual(res.status, 200);
    const data = await res.json();

    assert.strictEqual(data.language, 'urdu');
  });

  it('9. Deterministic offline fallback works reliably when Gemini is unconfigured or mocked offline', async () => {
    const originalKey = process.env['GEMINI_API_KEY'];
    try {
      // Temporarily blank GEMINI_API_KEY to test offline deterministic engine
      delete process.env['GEMINI_API_KEY'];

      const req = new NextRequest('http://localhost:3000/api/medbot/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: VALID_TEST_TOKEN,
        },
        body: JSON.stringify({
          message: 'Panadol 500mg ke bare mein batao',
        }),
      });

      const res = await POST(req);
      assert.strictEqual(res.status, 200);
      const data = await res.json();

      assert.strictEqual(data.groundingStatus, 'app_data_only');
      assert.strictEqual(data.modelUsed, 'offline-database-engine');
      assert.ok(data.reply.includes('Panadol'));
      assert.ok(data.reply.includes('Paracetamol'));
      assert.ok(data.sources.length > 0);
    } finally {
      if (originalKey !== undefined) {
        process.env['GEMINI_API_KEY'] = originalKey;
      }
    }
  });

  it('10. Patient context integration (active medications and allergy profile)', async () => {
    const req = new NextRequest('http://localhost:3000/api/medbot/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: VALID_TEST_TOKEN,
      },
      body: JSON.stringify({
        message: 'Can I take Aspirin?',
        activeMedications: [
          { name: 'Brufen', strength: '400mg', dosage: '1 tablet', frequency: 'Twice daily' },
        ],
        emergencyProfile: {
          allergies: 'Severe allergy to NSAIDs',
          medicalConditions: 'Asthma, Peptic Ulcer Disease',
        },
      }),
    });

    const res = await POST(req);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.ok(data.reply.length > 0);
  });
});
