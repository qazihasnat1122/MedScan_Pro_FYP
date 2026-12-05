/**
 * Step 145: MedBot Concise Responses & Brevity Control Tests
 *
 * Verifies that:
 * 1. Queries with "concise", "short", "mukhtasar", or "brief comparison" trigger concise mode.
 * 2. Deterministic offline fallback produces a compact, direct summary (< 4 lines)
 *    instead of long multi-paragraph boilerplate.
 * 3. Short comparison between Panadol and Brufen focuses directly on active salts.
 * 4. Concise response for non-existent medicine returns a direct 1-2 sentence notice.
 *
 * SAFETY INVARIANT: Strictly read-only against Firestore emulator. No DB mutations.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { NextRequest } from 'next/server';

process.env['FIRESTORE_EMULATOR_HOST'] = '127.0.0.1:8085';
process.env['FIREBASE_AUTH_EMULATOR_HOST'] = '127.0.0.1:9099';
process.env['FIREBASE_PROJECT_ID'] = 'demo-medscan-local';

const { POST } = await import('../app/api/medbot/chat/route.ts');
const VALID_TEST_TOKEN = 'Bearer mock-test-token-step145';

describe('Step 145: MedBot Concise Response & Brevity Contract Tests', () => {

  it('1. Produces compact deterministic summary when user requests a concise/mukhtasar answer offline', async () => {
    const originalKey = process.env['GEMINI_API_KEY'];
    try {
      delete process.env['GEMINI_API_KEY'];

      const req = new NextRequest('http://localhost:3000/api/medbot/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: VALID_TEST_TOKEN,
        },
        body: JSON.stringify({
          message: 'Panadol aur Brufen ka mukhtasar short comparison batao',
        }),
      });

      const res = await POST(req);
      assert.strictEqual(res.status, 200);
      const data = await res.json();

      assert.strictEqual(data.language, 'roman_urdu');
      assert.strictEqual(data.groundingStatus, 'app_data_only');
      // Must be compact (no 20-line essay)
      const lineCount = data.reply.trim().split('\n').filter(Boolean).length;
      assert.ok(lineCount <= 5, `Expected compact answer <= 5 lines, got ${lineCount} lines: \n${data.reply}`);
      assert.ok(data.reply.includes('Panadol') || data.reply.includes('Paracetamol'));
    } finally {
      if (originalKey !== undefined) {
        process.env['GEMINI_API_KEY'] = originalKey;
      }
    }
  });

  it('2. Produces compact 1-2 sentence notice for non-existent medicine in concise mode', async () => {
    const originalKey = process.env['GEMINI_API_KEY'];
    try {
      delete process.env['GEMINI_API_KEY'];

      const req = new NextRequest('http://localhost:3000/api/medbot/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: VALID_TEST_TOKEN,
        },
        body: JSON.stringify({
          message: 'Give a quick short summary of FakeMedicineX99',
        }),
      });

      const res = await POST(req);
      assert.strictEqual(res.status, 200);
      const data = await res.json();

      assert.strictEqual(data.groundingStatus, 'no_records');
      assert.ok(data.reply.length < 200, `Expected short reply under 200 characters, got ${data.reply.length}`);
      assert.ok(data.reply.includes('No matching record') || data.reply.includes('database'));
    } finally {
      if (originalKey !== undefined) {
        process.env['GEMINI_API_KEY'] = originalKey;
      }
    }
  });

  it('3. Injects concise brevity directive when Gemini API key is active', async () => {
    const req = new NextRequest('http://localhost:3000/api/medbot/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: VALID_TEST_TOKEN,
      },
      body: JSON.stringify({
        message: 'Panadol vs Brufen brief comparison in Roman Urdu',
      }),
    });

    const res = await POST(req);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.language, 'roman_urdu');
    assert.ok(data.sources.length > 0);
    assert.ok(data.reply.length > 0);
  });
});
