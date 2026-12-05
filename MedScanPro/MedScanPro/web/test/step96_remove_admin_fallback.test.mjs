/**
 * Step 96: Verify Removal of Hardcoded Admin Company Fallback
 *
 * Verifies that:
 * 1. Admin session calling POST /api/prices/submissions without companyId is rejected with HTTP 400
 *    ("Explicit companyId context is required"), and DOES NOT silently impersonate or default to GSK (comp_gs_pakistan).
 * 2. Admin session calling GET /api/company/medicines without ?companyId= is rejected with HTTP 403
 *    ("User is not associated with a company"), and DOES NOT silently default to GSK.
 * 3. Admin session providing explicit ?companyId=comp_gs_pakistan receives GSK catalog context.
 * 4. Company user (compliance@pharma.local) derives companyId strictly from the verified server session,
 *    receiving approved GSK medicines (e.g. Calpol 500mg Tablets) without hardcoded client fallbacks.
 * 5. Company user cannot spoof or submit for another company (cross-tenant 403 guard).
 * 6. Fail-closed medicine ownership guard strictly blocks non-owned medicines with HTTP 403.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { submitPrice } from '../services/price-submission.service.ts';

const AUTH_EMULATOR = 'http://127.0.0.1:9099';
const WEB_HOST = 'http://localhost:3000';

async function getSessionCookie(email, password) {
  const authUrl = `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key`;
  const authRes = await fetch(authUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const authData = await authRes.json();
  if (!authData.idToken) throw new Error(`Auth failed for ${email}`);

  const sessUrl = `${WEB_HOST}/api/auth/session`;
  const sessRes = await fetch(sessUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
    },
    body: JSON.stringify({ idToken: authData.idToken }),
  });
  const cookies = sessRes.headers.getSetCookie ? sessRes.headers.getSetCookie() : [sessRes.headers.get('set-cookie')].filter(Boolean);
  return cookies[0] ? cookies[0].split(';')[0] : '';
}

describe('Step 96: Removal of Hardcoded Admin Fallbacks', () => {
  it('1. Admin POST /api/prices/submissions without companyId returns HTTP 400 and does NOT default to GSK', async () => {
    const adminCookie = await getSessionCookie('admin@medscan.local', 'AdminPassword123!');
    assert.ok(adminCookie, 'Must obtain admin session cookie');

    // Admin attempts to submit price proposal without specifying companyId
    const res = await fetch(`${WEB_HOST}/api/prices/submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'cookie': adminCookie,
      },
      body: JSON.stringify({
        medicineId: 'med_calpol_500',
        proposedPrice: 4.50,
        justification: 'Admin test submission without company context',
      }),
    });

    assert.strictEqual(res.status, 400, 'Must return HTTP 400 Bad Request');
    const data = await res.json();
    assert.ok(
      data.error.includes('Explicit companyId context is required') || data.error.includes('Missing companyId'),
      `Error must state companyId context is required: ${data.error}`
    );
  });

  it('2. Admin GET /api/company/medicines without ?companyId= returns HTTP 403 and does NOT default to GSK', async () => {
    const adminCookie = await getSessionCookie('admin@medscan.local', 'AdminPassword123!');
    assert.ok(adminCookie, 'Must obtain admin session cookie');

    const res = await fetch(`${WEB_HOST}/api/company/medicines`, {
      headers: { 'cookie': adminCookie },
    });

    assert.strictEqual(res.status, 403, 'Must reject admin without explicit companyId with HTTP 403');
    const data = await res.json();
    assert.ok(
      data.error.includes('not associated with a company'),
      `Error must indicate user is not associated with a company: ${data.error}`
    );
  });

  it('3. Admin GET /api/company/medicines with explicit ?companyId=comp_gs_pakistan returns GSK medicines', async () => {
    const adminCookie = await getSessionCookie('admin@medscan.local', 'AdminPassword123!');
    assert.ok(adminCookie, 'Must obtain admin session cookie');

    const res = await fetch(`${WEB_HOST}/api/company/medicines?companyId=comp_gs_pakistan`, {
      headers: { 'cookie': adminCookie },
    });

    assert.strictEqual(res.status, 200, 'Must return HTTP 200 for explicit companyId');
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.companyId, 'comp_gs_pakistan');
    assert.ok(data.approved.some((m) => m.id === 'med_calpol_500'));
  });

  it('4. Company user derives companyId strictly from server-side session without query parameters', async () => {
    const pharmaCookie = await getSessionCookie('compliance@pharma.local', 'CompanyPassword123!');
    assert.ok(pharmaCookie, 'Must obtain pharma session cookie');

    const res = await fetch(`${WEB_HOST}/api/company/medicines`, {
      headers: { 'cookie': pharmaCookie },
    });

    assert.strictEqual(res.status, 200, 'Must return HTTP 200 for authenticated company user');
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.companyId, 'comp_gs_pakistan');
    const calpol = data.approved.find((m) => m.id === 'med_calpol_500');
    assert.ok(calpol, 'Calpol 500mg Tablets must be present in approved list');
    assert.strictEqual(calpol.referencePrice, 3.2);
  });

  it('5. Company user cross-company spoofing attempt in POST /api/prices/submissions is rejected with HTTP 403', async () => {
    const pharmaCookie = await getSessionCookie('compliance@pharma.local', 'CompanyPassword123!');
    assert.ok(pharmaCookie, 'Must obtain pharma session cookie');

    // GSK user attempts to submit pretending to be Abbott (comp_abbott_pk)
    const res = await fetch(`${WEB_HOST}/api/prices/submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'cookie': pharmaCookie,
      },
      body: JSON.stringify({
        companyId: 'comp_abbott_pk',
        medicineId: 'med_calpol_500',
        proposedPrice: 5.0,
        justification: 'Cross-tenant spoofing attempt',
      }),
    });

    assert.strictEqual(res.status, 403, 'Must reject cross-company spoofing with HTTP 403');
    const data = await res.json();
    assert.ok(data.error.includes('Multi-tenant violation'), `Error must state multi-tenant violation: ${data.error}`);
  });

  it('6. Medicine ownership verification fails closed for cross-company formulation', async () => {
    try {
      await submitPrice({
        companyId: 'comp_gs_pakistan',
        actorUid: 'usr_pharma_compliance',
        input: {
          medicineId: 'med_brufen_400', // Owned by Abbott
          proposedPrice: 120.0,
          justification: 'Cross-company proposal test',
        },
      });
      assert.fail('submitPrice must throw HTTP 403 for cross-company formulation');
    } catch (err) {
      assert.ok(err instanceof Error);
      assert.strictEqual(err.statusCode, 403);
      assert.ok(err.message.includes('Forbidden') && err.message.includes('owned by manufacturer'));
    }
  });
});
