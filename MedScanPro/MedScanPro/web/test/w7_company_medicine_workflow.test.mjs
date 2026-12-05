import assert from 'node:assert/strict';

// --- FAIL-CLOSED ENVIRONMENT GUARD ---
// Prevents accidental mutating integration tests from executing against the primary demo database (demo-medscan-local) or production.
const ALLOW_MUTATING = process.env.ALLOW_E2E_MUTATING_TESTS === 'true';
const E2E_PROJECT = process.env.E2E_FIREBASE_PROJECT;

if (!ALLOW_MUTATING || !E2E_PROJECT || E2E_PROJECT === 'demo-medscan-local' || E2E_PROJECT === 'medscan-bed48') {
  console.log('------------------------------------------------------------------------');
  console.log('SKIPPED: Mutating integration test blocked by fail-closed safety guard.');
  console.log(`Current Project Context: ${E2E_PROJECT || 'demo-medscan-local (Default Demo Database)'}`);
  console.log('Writing test records to the primary demo database or production is disabled.');
  console.log('To run E2E integration tests against an isolated test environment:');
  console.log('  E2E_FIREBASE_PROJECT=demo-medscan-e2e-isolated ALLOW_E2E_MUTATING_TESTS=true npm run test:e2e');
  console.log('------------------------------------------------------------------------');
  process.exit(0);
}

const AUTH_EMULATOR = process.env.TEST_AUTH_EMULATOR || 'http://127.0.0.1:9099';
const WEB_HOST = process.env.TEST_WEB_HOST || 'http://localhost:3000';

async function signInFirebase(email, password) {
  const url = `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function createSession(idToken) {
  const url = `${WEB_HOST}/api/auth/session`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
    },
    body: JSON.stringify({ idToken }),
  });
  const data = await res.json();
  const cookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get('set-cookie')].filter(Boolean);
  const setCookie = cookies[0] || '';
  return { status: res.status, data, setCookie };
}

async function run() {
  console.log('================================================================');
  console.log('W7 TEST: COMPANY MEDICINE SUBMISSION & MULTI-TENANT ISOLATION');
  console.log('================================================================');

  // 1. Authenticate as compliance@pharma.local
  console.log('\n--- 1. Authenticating Demo Pharma Compliance Officer ---');
  const compAuth = await signInFirebase('compliance@pharma.local', 'CompanyPassword123!');
  assert.equal(compAuth.status, 200, 'Compliance officer auth failed');
  console.log('✔ Firebase Auth succeeded for compliance@pharma.local');

  const compSession = await createSession(compAuth.data.idToken);
  assert.equal(compSession.status, 200, 'Session creation failed');
  assert.equal(compSession.data.user.platformRole, 'company_user');
  assert.equal(compSession.data.user.companyId, 'comp_gs_pakistan');
  assert.equal(compSession.data.user.companyRole, 'regulatory_officer');
  console.log(`✔ Verified session: role=${compSession.data.user.platformRole}, companyId=${compSession.data.user.companyId}, companyRole=${compSession.data.user.companyRole}`);

  const compCookie = compSession.setCookie.split(';')[0];

  // 2. Test GET /api/auth/session
  const getSessionRes = await fetch(`${WEB_HOST}/api/auth/session`, {
    headers: { cookie: compCookie },
  });
  const getSessionData = await getSessionRes.json();
  assert.equal(getSessionRes.status, 200);
  assert.equal(getSessionData.user.companyId, 'comp_gs_pakistan');
  console.log('✔ GET /api/auth/session verified server-side identity: comp_gs_pakistan');

  // 3. Multi-Tenant Cross-Company Submission Attack (Task 10)
  console.log('\n--- 2. Multi-Tenant Isolation: Cross-Company Submission Block ---');
  const crossCompanyPayload = {
    companyId: 'comp_getz_pharma', // Attempting to spoof another company
    medicineName: 'Illicit Spoofed Formulation',
    genericName: 'Spoofacillin',
    brandName: 'SpoofBrand',
    strength: '500mg',
    dosageForm: 'Tablet',
    registrationInfo: 'DRAP-SPOOF-001',
    packSize: '20 Tablets',
    indications: 'Testing unauthorized submission',
    storageCondition: 'Store below 25°C',
    precautions: 'None',
    description: 'Multi-tenant spoof probe',
    referencePrice: 100.0,
  };

  const crossCompRes = await fetch(`${WEB_HOST}/api/medicines/submissions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
      'cookie': compCookie,
    },
    body: JSON.stringify(crossCompanyPayload),
  });
  const crossCompData = await crossCompRes.json();
  assert.equal(crossCompRes.status, 403, 'Cross-company submission was NOT blocked with 403');
  assert.ok(
    crossCompData.error.includes('Multi-tenant violation') || crossCompData.error.includes('another company'),
    `Unexpected error message: ${crossCompData.error}`
  );
  console.log(`✔ Cross-company spoof attempt blocked with 403: "${crossCompData.error}"`);

  // 4. Test hardcoded/invalid company ID rejection
  console.log('\n--- 3. Invalid Company ID Guard ---');
  const invalidCompRes = await fetch(`${WEB_HOST}/api/medicines/submissions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
      'cookie': compCookie,
    },
    body: JSON.stringify({
      ...crossCompanyPayload,
      companyId: 'company_active',
    }),
  });
  const invalidCompData = await invalidCompRes.json();
  assert.equal(invalidCompRes.status, 403, 'company_active spoof was NOT blocked');
  console.log(`✔ Hardcoded 'company_active' blocked with 403: "${invalidCompData.error}"`);

  // 5. Valid Medicine Submission Workflow (Task 9)
  console.log('\n--- 4. Valid Medicine Submission Workflow ---');
  const timestamp = Date.now();
  const validMedicinePayload = {
    medicineName: `Augmentin 625mg Tablets (Lot ${timestamp})`,
    genericName: 'Co-Amoxiclav (Amoxicillin + Clavulanic Acid)',
    brandName: 'Augmentin',
    strength: '625mg',
    dosageForm: 'Tablet',
    registrationInfo: `DRAP-REG-004921-${timestamp}`,
    packSize: '14 Tablets in Blister Pack',
    indications: 'Treatment of severe bacterial infections including respiratory tract infections.',
    storageCondition: 'Store below 25°C in a dry place protected from light.',
    precautions: 'Contraindicated in patients with penicillin hypersensitivity.',
    description: 'Statutory broad-spectrum antibiotic formulation registered under GSK Pakistan.',
    referencePrice: 485.50,
  };

  const submitRes = await fetch(`${WEB_HOST}/api/medicines/submissions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
      'cookie': compCookie,
    },
    body: JSON.stringify(validMedicinePayload),
  });
  const submitData = await submitRes.json();
  assert.equal(submitRes.status, 201, `Submission failed with status ${submitRes.status}: ${JSON.stringify(submitData)}`);
  assert.ok(submitData.submission.id, 'No submission ID returned');
  assert.equal(submitData.submission.companyId, 'comp_gs_pakistan');
  assert.equal(submitData.submission.companyName, 'GlaxoSmithKline Pakistan');
  assert.equal(submitData.submission.status, 'pending');
  assert.equal(submitData.submission.submittedBy, 'usr_pharma_compliance');
  const submissionId = submitData.submission.id;
  console.log(`✔ Medicine successfully submitted: ID=${submissionId}, Company=${submitData.submission.companyName}, Status=${submitData.submission.status}`);

  // 6. Admin Review Visibility (Task 9)
  console.log('\n--- 5. Admin Review Visibility & Decision Workflow ---');
  const adminAuth = await signInFirebase('admin@medscan.local', 'AdminPassword123!');
  const adminSession = await createSession(adminAuth.data.idToken);
  const adminCookie = adminSession.setCookie.split(';')[0];

  // List pending submissions as DRAP Admin
  const listRes = await fetch(`${WEB_HOST}/api/admin/medicines/submissions?status=pending`, {
    headers: { cookie: adminCookie },
  });
  const listData = await listRes.json();
  assert.equal(listRes.status, 200);
  const found = listData.submissions.find((s) => s.id === submissionId);
  assert.ok(found, `Submitted medicine ${submissionId} was not visible to DRAP Admin`);
  console.log(`✔ DRAP Admin verified pending submission in regulatory queue: "${found.medicineName}"`);

  // Admin approves submission
  const reviewRes = await fetch(`${WEB_HOST}/api/admin/medicines/submissions`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
      'cookie': adminCookie,
    },
    body: JSON.stringify({
      submissionId,
      status: 'approved',
    }),
  });
  const reviewData = await reviewRes.json();
  assert.equal(reviewRes.status, 200, `Admin review failed: ${JSON.stringify(reviewData)}`);
  assert.equal(reviewData.submission.status, 'approved');
  console.log(`✔ DRAP Admin successfully approved submission: status=${reviewData.submission.status}`);

  // 7. Verify Company Dashboard reflects the live data
  console.log('\n--- 6. Company Operations Dashboard Integration ---');
  const dashRes = await fetch(`${WEB_HOST}/api/company/dashboard`, {
    headers: { cookie: compCookie },
  });
  const dashData = await dashRes.json();
  assert.equal(dashRes.status, 200);
  assert.ok(dashData.stats.approvedMedicines >= 1);
  console.log(`✔ Company dashboard loaded live metrics: Approved Medicines=${dashData.stats.approvedMedicines}, Batches=${dashData.stats.totalBatches}`);

  console.log('\n================================================================');
  console.log('ALL WORKFLOWS AND MULTI-TENANT CHECKS PASSED WITH 100% SUCCESS!');
  console.log('================================================================');
}

run().catch((err) => {
  console.error('\n❌ Test Execution Failed:', err);
  process.exit(1);
});
