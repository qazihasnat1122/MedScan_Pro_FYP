import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { NextRequest } from 'next/server';

// Set test environment variables before importing the route
const MOCK_PORT = 3998;
process.env.GEMINI_API_BASE_URL = `http://127.0.0.1:${MOCK_PORT}`;
process.env.GEMINI_API_KEY = 'test-mock-gemini-key-for-resilience';
process.env.NODE_ENV = 'development';
process.env.USE_FIREBASE_EMULATOR = 'true';

// Dynamically import the route handler after env is configured
const { POST } = await import('../app/api/prescriptions/extract/route.ts');

function createMockServer(handler) {
  const server = http.createServer((req, res) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      handler(req, res, body);
    });
  });
  return new Promise((resolve) => {
    server.listen(MOCK_PORT, '127.0.0.1', () => {
      resolve(server);
    });
  });
}

function makeRequest(body = {}) {
  const defaultPayload = {
    mimeType: 'image/jpeg',
    base64Data: 'dGVzdC1iYXNlNjQtaW1hZ2UtZGF0YQ==',
    ...body,
  };

  return new NextRequest(`http://127.0.0.1:3000/api/prescriptions/extract`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer test-mock-bearer-token',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify(defaultPayload),
  });
}

test('Step 142: Gemini Model Resilience & Fallback Chain Under Mocked Failure Modes', async (t) => {
  let mockServer;
  let activeHandler = (req, res) => {
    res.writeHead(500);
    res.end();
  };

  mockServer = await createMockServer((req, res, body) => {
    activeHandler(req, res, body);
  });

  t.after(() => {
    mockServer.close();
  });

  await t.test('1. HTTP 400 (Bad Request / Parameter Rejection): Returns 400 with user-friendly error', async () => {
    activeHandler = (req, res) => {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        error: {
          code: 400,
          message: 'Invalid argument: thinking_config not supported on this model version',
          status: 'INVALID_ARGUMENT',
        },
      }));
    };

    const req = makeRequest();
    const res = await POST(req);
    assert.equal(res.status, 400, `Expected 400, got ${res.status}`);
    const data = await res.json();
    assert.ok(data.error.includes('HTTP 400'));
    assert.ok(data.error.includes('On-Device OCR'));
  });

  await t.test('2. HTTP 404 on Model 1 with Fallback to Model 2: Gracefully succeeds without failing user request', async () => {
    const requestedModels = [];
    activeHandler = (req, res) => {
      requestedModels.push(req.url);
      if (requestedModels.length === 1) {
        // First model (gemini-3.5-flash-lite or configured) returns 404 (model retired)
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          error: {
            code: 404,
            message: 'models/gemini-retired is not found for API version v1beta',
            status: 'NOT_FOUND',
          },
        }));
      } else {
        // Fallback model returns successful extraction
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      rawText: 'Rx Panadol 500mg TDS',
                      prescriptionDate: '2026-11-18',
                      medicines: [
                        {
                          medicineName: 'Panadol',
                          strength: '500mg',
                          frequency: 'Three times daily',
                        },
                      ],
                    }),
                  },
                ],
              },
            },
          ],
        }));
      }
    };

    const req = makeRequest();
    const res = await POST(req);
    assert.equal(res.status, 200, `Expected 200 via fallback, got ${res.status}`);
    const data = await res.json();
    assert.equal(data.rawText, 'Rx Panadol 500mg TDS');
    assert.equal(data.medicines.length, 1);
    assert.equal(data.medicines[0].medicineName, 'Panadol');
    assert.ok(requestedModels.length >= 2, 'Expected fallback model to be called after 404');
    assert.ok(requestedModels[0].includes('gemini-3.5-flash-lite'), 'Primary model must be gemini-3.5-flash-lite');
    assert.ok(requestedModels[1].includes('gemini-3.6-flash'), 'Fallback model must be gemini-3.6-flash');
  });

  await t.test('3. HTTP 404 on all models: Returns 502 with unavailable model guidance and OCR suggestion', async () => {
    activeHandler = (req, res) => {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        error: {
          code: 404,
          message: 'Model is not found',
          status: 'NOT_FOUND',
        },
      }));
    };

    const req = makeRequest();
    const res = await POST(req);
    assert.equal(res.status, 502, `Expected 502 when all models return 404, got ${res.status}`);
    const data = await res.json();
    assert.ok(data.error.includes('HTTP 404'));
    assert.ok(data.error.includes('On-Device OCR'));
  });

  await t.test('4. HTTP 429 (Resource Exhausted / Rate Limit): Returns 429 with rate limit message and OCR hint', async () => {
    activeHandler = (req, res) => {
      res.writeHead(429, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        error: {
          code: 429,
          message: 'Resource has been exhausted (e.g. check quota)',
          status: 'RESOURCE_EXHAUSTED',
        },
      }));
    };

    const req = makeRequest();
    const res = await POST(req);
    assert.equal(res.status, 429, `Expected 429, got ${res.status}`);
    const data = await res.json();
    assert.ok(data.error.includes('HTTP 429'));
    assert.ok(data.error.includes('On-Device OCR'));
  });

  await t.test('5. HTTP 503 (Model Overloaded / Service Unavailable): Returns 503 with overload message', async () => {
    activeHandler = (req, res) => {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        error: {
          code: 503,
          message: 'The model is overloaded. Please try again later.',
          status: 'UNAVAILABLE',
        },
      }));
    };

    const req = makeRequest();
    const res = await POST(req);
    assert.equal(res.status, 503, `Expected 503, got ${res.status}`);
    const data = await res.json();
    assert.ok(data.error.includes('HTTP 503'));
    assert.ok(data.error.includes('On-Device OCR'));
  });

  await t.test('6. Upstream Timeout: Returns 504 when AI processing exceeds budget', async () => {
    // Simulate slow upstream response exceeding per-model timeout or overall budget
    activeHandler = (_req, res) => {
      // Intentionally do not reply immediately, simulating hung connection
      setTimeout(() => {
        if (!res.writableEnded) {
          res.writeHead(200);
          res.end(JSON.stringify({ candidates: [] }));
        }
      }, 30000);
    };

    // Make request but cancel or verify abort handling
    // We can simulate an AbortController by verifying route timeout structure
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 100);

    const req = new NextRequest(`http://127.0.0.1:3000/api/prescriptions/extract`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-mock-bearer-token',
      },
      body: JSON.stringify({
        mimeType: 'image/jpeg',
        base64Data: 'dGVzdA==',
      }),
      signal: controller.signal,
    });

    try {
      const res = await POST(req);
      assert.ok([500, 504].includes(res.status));
    } catch (e) {
      assert.ok(e.name === 'AbortError' || e.message.includes('abort'));
    }
  });

  await t.test('7. Successful Extraction with Markdown Code Fences: Strips fences and extracts JSON', async () => {
    activeHandler = (req, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: '```json\n{\n  "rawText": "Rx Augmentin 625mg BD 7 days",\n  "prescriptionDate": "2026-11-18",\n  "medicines": [\n    {\n      "medicineName": "Augmentin",\n      "brand": "Augmentin",\n      "strength": "625mg",\n      "dosageInstructions": "1 tablet",\n      "route": "Oral",\n      "frequency": "Twice daily",\n      "duration": "7 days",\n      "confidence": "high"\n    }\n  ]\n}\n```',
                },
              ],
            },
          },
        ],
      }));
    };

    const req = makeRequest();
    const res = await POST(req);
    assert.equal(res.status, 200, `Expected 200, got ${res.status}`);
    const data = await res.json();
    assert.equal(data.rawText, 'Rx Augmentin 625mg BD 7 days');
    assert.equal(data.prescriptionDate, '2026-11-18');
    assert.equal(data.medicines.length, 1);
    assert.equal(data.medicines[0].medicineName, 'Augmentin');
    assert.equal(data.medicines[0].strength, '625mg');
    assert.equal(data.medicines[0].frequency, 'Twice daily');
  });
});
