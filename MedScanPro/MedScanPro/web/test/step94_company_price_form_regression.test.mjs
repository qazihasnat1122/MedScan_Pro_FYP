/**
 * Step 94: Company Price Form Session Regression & Ownership Guard Tests
 *
 * Verifies:
 * 1. Medicines with missing manufacturerId FAIL CLOSED with HTTP 403 (cannot bypass ownership).
 * 2. Cross-company medicine proposals FAIL CLOSED with HTTP 403.
 * 3. Authorized GSK company user (compliance@pharma.local) receives 200 OK with companyId='comp_gs_pakistan'
 *    and approved medicines including Calpol 500mg Tablets (referencePrice: 3.20).
 * 4. Competitor medicines are strictly isolated and not returned to GSK.
 * 5. Consumer / unauthenticated sessions are strictly rejected with 403 / 401.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { submitPrice } from '../services/price-submission.service.ts';
import { getAdminFirestore } from '../lib/firebase/admin.ts';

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

describe('Step 94: Fail-Closed Medicine Ownership Guards', () => {
  it('1. Rejects price proposal for non-owned formulary benchmark (HTTP 403 fail-closed)', async () => {
    // med_asthalin_4 is a standard formulary benchmark (mfg_standard_formulary)
    try {
      await submitPrice({
        companyId: 'comp_gs_pakistan',
        actorUid: 'usr_pharma_compliance',
        input: {
          medicineId: 'med_asthalin_4',
          proposedPrice: 50.0,
          justification: 'Attempting to propose price for formulary benchmark formulation',
        },
      });
      assert.fail('submitPrice must fail closed for formulary benchmark formulations');
    } catch (err) {
      assert.ok(err instanceof Error);
      assert.strictEqual(err.statusCode, 403, 'Must attach HTTP 403 statusCode');
      assert.ok(
        err.message.includes('Forbidden') && err.message.includes('owned by manufacturer'),
        `Error must indicate forbidden unauthorized ownership: ${err.message}`
      );
    }
  });

  it('2. Rejects cross-company medicine proposals (HTTP 403 fail-closed)', async () => {
    // med_brufen_400 belongs to Abbott (comp_abbott_pk)
    try {
      await submitPrice({
        companyId: 'comp_gs_pakistan',
        actorUid: 'usr_pharma_compliance',
        input: {
          medicineId: 'med_brufen_400',
          proposedPrice: 15.0,
          justification: 'Attempting to propose price for competitor formulation',
        },
      });
      assert.fail('submitPrice must reject cross-company formulation');
    } catch (err) {
      assert.ok(err instanceof Error);
      assert.strictEqual(err.statusCode, 403, 'Must attach HTTP 403 statusCode');
      assert.ok(
        err.message.includes('Forbidden') && err.message.includes('owned by manufacturer'),
        `Error must specify manufacturer ownership mismatch: ${err.message}`
      );
    }
  });
});

describe('Step 94: Company Medicines Endpoint & Multi-Tenant Session Isolation', () => {
  it('3. GET /api/company/medicines returns approved formulations for compliance@pharma.local', async () => {
    const cookie = await getSessionCookie('compliance@pharma.local', 'CompanyPassword123!');
    assert.ok(cookie, 'Must obtain valid session cookie');

    const res = await fetch(`${WEB_HOST}/api/company/medicines`, {
      headers: { 'cookie': cookie },
    });
    assert.strictEqual(res.status, 200, 'Must return HTTP 200');

    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.companyId, 'comp_gs_pakistan');
    assert.ok(Array.isArray(data.approved), 'approved must be an array');
    assert.ok(data.approved.length >= 1, 'Must contain approved GSK formulations');

    // Confirm Calpol 500mg Tablets is present with correct referencePrice
    const calpol = data.approved.find((m) => m.id === 'med_calpol_500');
    assert.ok(calpol, 'Calpol 500mg Tablets (med_calpol_500) must be present in approved list');
    assert.strictEqual(calpol.medicineName, 'Calpol 500mg Tablets');
    assert.strictEqual(calpol.referencePrice, 3.2);

    // Confirm competitor medicines are strictly excluded
    const brufen = data.approved.find((m) => m.id === 'med_brufen_400');
    assert.strictEqual(brufen, undefined, 'Competitor medicine (med_brufen_400) must NOT appear in GSK catalog');

    const ciproxin = data.approved.find((m) => m.id === 'med_ciproxin_500');
    assert.strictEqual(ciproxin, undefined, 'Competitor medicine (med_ciproxin_500) must NOT appear in GSK catalog');
  });

  it('4. Rejects consumer user from accessing /api/company/medicines with HTTP 403', async () => {
    const cookie = await getSessionCookie('consumer@medscan.local', 'ConsumerPassword123!');
    assert.ok(cookie);

    const res = await fetch(`${WEB_HOST}/api/company/medicines`, {
      headers: { 'cookie': cookie },
    });
    assert.strictEqual(res.status, 403, 'Consumer must be rejected with HTTP 403');
    const data = await res.json();
    assert.ok(data.error.includes('not associated with a company'));
  });

  it('5. Rejects unauthenticated request from /api/company/medicines with HTTP 401', async () => {
    const res = await fetch(`${WEB_HOST}/api/company/medicines`);
    assert.strictEqual(res.status, 401, 'Unauthenticated request must be rejected with HTTP 401');
  });
});
