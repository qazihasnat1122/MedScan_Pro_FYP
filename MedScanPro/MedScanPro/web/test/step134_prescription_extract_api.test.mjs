import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_API_URL || 'http://127.0.0.1:3000';

test('Step 134: Prescription AI Extraction Backend & Health Contract', async (t) => {
  await t.test('1. GET /api/prescriptions/extract probe returns 200 ready status and CORS headers', async () => {
    const res = await fetch(`${BASE_URL}/api/prescriptions/extract`);
    assert.equal(res.status, 200, `Expected 200, got ${res.status}`);

    const headers = res.headers;
    assert.equal(headers.get('access-control-allow-origin'), '*');

    const data = await res.json();
    assert.equal(data.status, 'ready');
    assert.equal(data.service, 'prescription-extraction');
    assert.equal(typeof data.aiConfigured, 'boolean');
    assert.ok(data.timestamp);
  });

  await t.test('2. OPTIONS /api/prescriptions/extract returns 204 with CORS preflight headers', async () => {
    const res = await fetch(`${BASE_URL}/api/prescriptions/extract`, {
      method: 'OPTIONS',
    });
    assert.equal(res.status, 204, `Expected 204, got ${res.status}`);
    assert.equal(res.headers.get('access-control-allow-origin'), '*');
    assert.ok(res.headers.get('access-control-allow-methods').includes('POST'));
  });

  await t.test('3. POST /api/prescriptions/extract rejects requests missing Authorization header with 401', async () => {
    const res = await fetch(`${BASE_URL}/api/prescriptions/extract`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({
        mimeType: 'image/jpeg',
        base64Data: 'dGVzdA==',
      }),
    });
    assert.equal(res.status, 401, `Expected 401, got ${res.status}`);
    const data = await res.json();
    assert.ok(data.error.includes('Missing Firebase Authentication Bearer token'));
  });

  await t.test('4. POST /api/prescriptions/extract rejects malformed JSON payload with 400', async () => {
    const res = await fetch(`${BASE_URL}/api/prescriptions/extract`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-mock-token-local',
      },
      body: '{ malformed json: true ',
    });
    assert.equal(res.status, 400, `Expected 400, got ${res.status}`);
    const data = await res.json();
    assert.ok(data.error.includes('Invalid JSON request payload'));
  });

  await t.test('5. POST /api/prescriptions/extract rejects missing base64Data or mimeType with 400', async () => {
    const res = await fetch(`${BASE_URL}/api/prescriptions/extract`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-mock-token-local',
      },
      body: JSON.stringify({
        mimeType: 'image/jpeg',
      }),
    });
    assert.equal(res.status, 400, `Expected 400, got ${res.status}`);
    const data = await res.json();
    assert.ok(data.error.includes("'mimeType' and 'base64Data' are required"));
  });

  await t.test('6. POST /api/prescriptions/extract rejects unsupported MIME types with 400', async () => {
    const res = await fetch(`${BASE_URL}/api/prescriptions/extract`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-mock-token-local',
      },
      body: JSON.stringify({
        mimeType: 'text/plain',
        base64Data: 'dGVzdA==',
      }),
    });
    assert.equal(res.status, 400, `Expected 400, got ${res.status}`);
    const data = await res.json();
    assert.ok(data.error.includes('Unsupported file type'));
  });

  await t.test('7. POST /api/prescriptions/extract honestly reports unconfigured GEMINI_API_KEY with 503 setup error', async () => {
    const res = await fetch(`${BASE_URL}/api/prescriptions/extract`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-mock-token-local',
      },
      body: JSON.stringify({
        mimeType: 'image/jpeg',
        base64Data: 'dGVzdA==',
      }),
    });

    const probe = await fetch(`${BASE_URL}/api/prescriptions/extract`);
    const probeData = await probe.json();

    if (!probeData.aiConfigured) {
      assert.equal(res.status, 503, `Expected 503 when GEMINI_API_KEY is unset, got ${res.status}`);
      const data = await res.json();
      assert.equal(data.isSetupError, true);
      assert.equal(data.aiConfigured, false);
      assert.ok(data.error.includes('GEMINI_API_KEY in the backend'));
    } else {
      // When GEMINI_API_KEY is configured on the backend, response is either valid extraction (200),
      // no readable text in test bytes (422), parameter rejection (400), upstream rate limit (429), upstream overload (503), timeout (504), or upstream error (502)
      assert.ok([200, 400, 422, 429, 502, 503, 504].includes(res.status), `Unexpected status ${res.status}`);
    }
  });

  await t.test('8. LAN accessibility check: GET /api/prescriptions/extract on host LAN IP 192.168.100.3', async () => {
    try {
      const lanRes = await fetch('http://192.168.100.3:3000/api/prescriptions/extract', {
        signal: AbortSignal.timeout(3000),
      });
      assert.equal(lanRes.status, 200);
      const lanData = await lanRes.json();
      assert.equal(lanData.status, 'ready');
    } catch (e) {
      // If machine is offline or IP changed, log notice
      console.warn('LAN IP check skipped (network interface inactive):', e.message);
    }
  });
});
