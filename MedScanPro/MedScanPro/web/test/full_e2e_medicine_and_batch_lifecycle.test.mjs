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
  console.log('========================================================================');
  console.log('TEST: COMPLETE COMPANY & ADMIN LIFECYCLE (MEDICINE + BATCH SUBMISSION)');
  console.log('========================================================================');

  // --- Step 1: Login Compliance Officer ---
  console.log('\n1. Logging in as Pharma Compliance Officer...');
  const compAuth = await signInFirebase('compliance@pharma.local', 'CompanyPassword123!');
  assert.equal(compAuth.status, 200);
  const compSession = await createSession(compAuth.data.idToken);
  assert.equal(compSession.status, 200);
  const compCookie = compSession.setCookie.split(';')[0];
  console.log('✔ Pharma Compliance Officer authenticated (comp_gs_pakistan)');

  // --- Step 2: Submit Medicine ---
  console.log('\n2. Submitting new medicine formulation from Company Portal...');
  const ts = Date.now();
  const medicinePayload = {
    medicineName: `Ceftriaxone 1g Injection (${ts})`,
    genericName: 'Ceftriaxone Sodium',
    brandName: 'Rocephin',
    strength: '1g',
    dosageForm: 'Injection',
    registrationInfo: `DRAP-INJ-${ts}`,
    packSize: '1 Vial + 1 Solvent Ampoule',
    indications: 'Severe bacterial infections, hospital-acquired pneumonia, sepsis',
    storageCondition: 'Store below 25°C protected from light',
    precautions: 'Hypersensitivity to cephalosporins, neonates with hyperbilirubinemia',
    description: 'Third-generation cephalosporin antibiotic for IV/IM administration',
    referencePrice: 620.0,
  };

  const submitMedRes = await fetch(`${WEB_HOST}/api/medicines/submissions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
      'cookie': compCookie,
    },
    body: JSON.stringify(medicinePayload),
  });
  const submitMedData = await submitMedRes.json();
  assert.equal(submitMedRes.status, 201, `Medicine submit failed: ${JSON.stringify(submitMedData)}`);
  const medicineId = submitMedData.submission.id;
  console.log(`✔ Medicine created: ID=${medicineId}, status=${submitMedData.submission.status}`);

  // --- Step 3: Verify Medicine appears in Company Portal ---
  console.log('\n3. Verifying medicine appears on Company Portal (/company/medicines)...');
  const getCompMedsRes = await fetch(`${WEB_HOST}/api/company/medicines`, {
    headers: { cookie: compCookie },
  });
  const getCompMedsData = await getCompMedsRes.json();
  assert.equal(getCompMedsRes.status, 200);
  const foundInCompany = getCompMedsData.medicines.find((m) => m.id === medicineId);
  assert.ok(foundInCompany, 'Submitted medicine was NOT returned on /api/company/medicines');
  assert.equal(foundInCompany.status, 'pending');
  console.log(`✔ Medicine visible on Company Portal: "${foundInCompany.medicineName}" (status: ${foundInCompany.status})`);

  // --- Step 4: Login Admin and Verify Queue ---
  console.log('\n4. Logging in as DRAP Central Admin...');
  const adminAuth = await signInFirebase('admin@medscan.local', 'AdminPassword123!');
  assert.equal(adminAuth.status, 200);
  const adminSession = await createSession(adminAuth.data.idToken);
  assert.equal(adminSession.status, 200);
  const adminCookie = adminSession.setCookie.split(';')[0];
  console.log('✔ DRAP Admin authenticated');

  console.log('\n5. Verifying medicine appears in Admin review queue (/admin/medicines)...');
  const getAdminMedsRes = await fetch(`${WEB_HOST}/api/admin/medicines/submissions?status=pending`, {
    headers: { cookie: adminCookie },
  });
  const getAdminMedsData = await getAdminMedsRes.json();
  assert.equal(getAdminMedsRes.status, 200);
  const foundInAdmin = getAdminMedsData.submissions.find((s) => s.id === medicineId);
  assert.ok(foundInAdmin, 'Submitted medicine was NOT visible in DRAP Admin queue');
  console.log(`✔ Medicine visible in DRAP Admin queue: "${foundInAdmin.medicineName}" from "${foundInAdmin.companyName}"`);

  // --- Step 5: Admin Approves Medicine ---
  console.log('\n6. DRAP Admin approves medicine formulation...');
  const approveMedRes = await fetch(`${WEB_HOST}/api/admin/medicines/submissions`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
      'cookie': adminCookie,
    },
    body: JSON.stringify({
      submissionId: medicineId,
      status: 'approved',
    }),
  });
  const approveMedData = await approveMedRes.json();
  assert.equal(approveMedRes.status, 200, `Approval failed: ${JSON.stringify(approveMedData)}`);
  assert.equal(approveMedData.submission.status, 'approved');
  console.log(`✔ DRAP Admin approved medicine. Catalog record activated!`);

  // --- Step 6: Verify Medicine is now Approved in Company Portal ---
  console.log('\n7. Verifying medicine status updated to "approved" in Company Portal...');
  const recheckCompMedsRes = await fetch(`${WEB_HOST}/api/company/medicines`, {
    headers: { cookie: compCookie },
  });
  const recheckCompMedsData = await recheckCompMedsRes.json();
  const approvedInCompany = recheckCompMedsData.medicines.find((m) => m.id === medicineId);
  assert.ok(approvedInCompany);
  assert.equal(approvedInCompany.status, 'approved');
  console.log(`✔ Company Portal verified medicine is APPROVED: "${approvedInCompany.medicineName}"`);

  // --- Step 7: Submit Batch for Approved Medicine ---
  console.log('\n8. Submitting new production batch from Company Portal...');
  const batchNumber = `B-CEF-${ts.toString().slice(-6)}`;
  const batchPayload = {
    batchNumber,
    medicineId,
    manufacturingDate: '2026-03-01',
    expiryDate: '2029-03-01',
    identifiers: [`PKG-${batchNumber}-001`, `PKG-${batchNumber}-002`, `PKG-${batchNumber}-003`],
  };

  const submitBatchRes = await fetch(`${WEB_HOST}/api/batches/submissions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
      'cookie': compCookie,
    },
    body: JSON.stringify(batchPayload),
  });
  const submitBatchData = await submitBatchRes.json();
  assert.equal(submitBatchRes.status, 201, `Batch submit failed: ${JSON.stringify(submitBatchData)}`);
  const batchSubmissionId = submitBatchData.submission.id;
  console.log(`✔ Batch created: ID=${batchSubmissionId}, Number=${batchNumber}, status=${submitBatchData.submission.status}`);

  // --- Step 8: Verify Batch appears in Company Portal ---
  console.log('\n9. Verifying batch appears on Company Portal (/company/batches)...');
  const getCompBatchesRes = await fetch(`${WEB_HOST}/api/company/batches`, {
    headers: { cookie: compCookie },
  });
  const getCompBatchesData = await getCompBatchesRes.json();
  assert.equal(getCompBatchesRes.status, 200);
  const foundBatchInComp = getCompBatchesData.batches.find((b) => b.id === batchSubmissionId || b.batchNumber === batchNumber);
  assert.ok(foundBatchInComp, 'Submitted batch was NOT returned on /api/company/batches');
  assert.equal(foundBatchInComp.status, 'pending');
  console.log(`✔ Batch visible on Company Portal: "${foundBatchInComp.batchNumber}" (status: ${foundBatchInComp.status})`);

  // --- Step 9: Verify Batch appears in Admin Portal ---
  console.log('\n10. Verifying batch appears in DRAP Admin queue (/admin/batches)...');
  const getAdminBatchesRes = await fetch(`${WEB_HOST}/api/admin/batches/submissions?status=pending`, {
    headers: { cookie: adminCookie },
  });
  const getAdminBatchesData = await getAdminBatchesRes.json();
  assert.equal(getAdminBatchesRes.status, 200);
  const foundBatchInAdmin = getAdminBatchesData.submissions.find((s) => s.id === batchSubmissionId);
  assert.ok(foundBatchInAdmin, 'Submitted batch was NOT visible in DRAP Admin queue');
  console.log(`✔ Batch visible in DRAP Admin queue: "${foundBatchInAdmin.batchNumber}"`);

  // --- Step 10: Admin Approves & Activates Batch ---
  console.log('\n11. DRAP Admin approves and activates batch for mobile verification...');
  const approveBatchRes = await fetch(`${WEB_HOST}/api/admin/batches/submissions`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
      'cookie': adminCookie,
    },
    body: JSON.stringify({
      submissionId: batchSubmissionId,
      status: 'approved',
    }),
  });
  const approveBatchData = await approveBatchRes.json();
  assert.equal(approveBatchRes.status, 200, `Batch approval failed: ${JSON.stringify(approveBatchData)}`);
  assert.equal(approveBatchData.submission.status, 'approved');
  console.log(`✔ DRAP Admin approved batch. Status updated to approved!`);

  // --- Step 11: Verify Batch is now Active in Company Portal ---
  console.log('\n12. Verifying batch is now active in Company Portal...');
  const recheckCompBatchesRes = await fetch(`${WEB_HOST}/api/company/batches`, {
    headers: { cookie: compCookie },
  });
  const recheckCompBatchesData = await recheckCompBatchesRes.json();
  const activeBatchInComp = recheckCompBatchesData.batches.find((b) => b.batchNumber === batchNumber);
  assert.ok(activeBatchInComp);
  assert.equal(activeBatchInComp.status, 'active');
  console.log(`✔ Company Portal verified batch is ACTIVE: "${activeBatchInComp.batchNumber}" (status: ${activeBatchInComp.status})`);

  console.log('\n========================================================================');
  console.log('100% COMPLETE: MEDICINES AND BATCHES SAVE, DISPLAY & APPROVE SEAMLESSLY!');
  console.log('========================================================================');
}

run().catch((err) => {
  console.error('\n❌ Lifecycle Test Failed:', err);
  process.exit(1);
});
