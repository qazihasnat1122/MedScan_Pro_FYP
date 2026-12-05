/**
 * Step 98: Price Submission Authorization & RBAC Regression Test Suite
 *
 * Verifies that:
 * 1. canSubmitPrice correctly allows regulatory_officer, company_admin, company_owner.
 * 2. canSubmitPrice strictly rejects quality_officer and viewer.
 * 3. compliance@pharma.local (regulatory_officer under GSK) has verified company membership.
 * 4. Admin session attempting to submit price for GSK is rejected with HTTP 403
 *    ("Unauthorized to submit price updates for this company") because admin is not a company member.
 * 5. Consumer session attempting to submit price is rejected with HTTP 403
 *    ("Forbidden: Insufficient privileges to submit prices").
 * 6. Calpol 500mg Tablets (med_calpol_500) referencePrice remains exactly 3.20 (PKR 3.20).
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { canSubmitPrice } from '../lib/types/roles.ts';
import { getCompanyMembership } from '../services/membership.service.ts';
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

describe('Step 98: Role-Based Access Control for Price Submissions', () => {
  it('1. canSubmitPrice enforces strict role permissions', () => {
    // Authorized roles
    assert.strictEqual(canSubmitPrice('company_owner'), true, 'company_owner must be allowed');
    assert.strictEqual(canSubmitPrice('company_admin'), true, 'company_admin must be allowed');
    assert.strictEqual(canSubmitPrice('regulatory_officer'), true, 'regulatory_officer must be allowed');

    // Unauthorized company roles
    assert.strictEqual(canSubmitPrice('quality_officer'), false, 'quality_officer must be rejected');
    assert.strictEqual(canSubmitPrice('viewer'), false, 'viewer must be rejected');
  });

  it('2. compliance@pharma.local has valid membership under GSK with regulatory_officer role', async () => {
    const membership = await getCompanyMembership('comp_gs_pakistan', 'usr_pharma_compliance');
    assert.ok(membership, 'Membership record must exist in companies/comp_gs_pakistan/members');
    assert.strictEqual(membership.companyRole, 'regulatory_officer');
    assert.strictEqual(membership.companyId, 'comp_gs_pakistan');
    assert.strictEqual(canSubmitPrice(membership.companyRole), true);
  });

  it('3. Admin session is rejected with HTTP 403 when attempting company price submission', async () => {
    const adminCookie = await getSessionCookie('admin@medscan.local', 'AdminPassword123!');
    assert.ok(adminCookie);

    const res = await fetch(`${WEB_HOST}/api/prices/submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'cookie': adminCookie,
      },
      body: JSON.stringify({
        companyId: 'comp_gs_pakistan',
        medicineId: 'med_calpol_500',
        medicineName: 'Calpol 500mg Tablets',
        currentPrice: 3.2,
        proposedPrice: 3.8,
        justification: 'Admin attempting submission',
      }),
    });

    assert.strictEqual(res.status, 403, 'Admin must be rejected with HTTP 403 (not a company member)');
    const data = await res.json();
    assert.ok(
      data.error.includes('Unauthorized to submit price updates for this company') || data.error.includes('Forbidden'),
      `Error must reflect lack of company membership: ${data.error}`
    );
  });

  it('4. Consumer session is rejected with HTTP 403 (Insufficient privileges)', async () => {
    const consumerCookie = await getSessionCookie('consumer@medscan.local', 'ConsumerPassword123!');
    assert.ok(consumerCookie);

    const res = await fetch(`${WEB_HOST}/api/prices/submissions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'cookie': consumerCookie,
      },
      body: JSON.stringify({
        medicineId: 'med_calpol_500',
        proposedPrice: 3.8,
        justification: 'Consumer attempting submission',
      }),
    });

    assert.strictEqual(res.status, 403);
    const data = await res.json();
    assert.ok(data.error.includes('Insufficient privileges'));
  });

  it('5. Calpol 500mg Tablets referencePrice remains exactly 3.20 in Firestore', async () => {
    const db = getAdminFirestore();
    const doc = await db.collection('medicines').doc('med_calpol_500').get();
    assert.ok(doc.exists, 'med_calpol_500 must exist');
    assert.strictEqual(doc.data()?.referencePrice, 3.2, 'referencePrice must remain 3.20 PKR');
  });
});
