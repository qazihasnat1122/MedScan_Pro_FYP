/**
 * MedScan Pro - Step 123: Isolated Company -> Admin -> Mobile Approval Integration Test
 *
 * Environment: Isolated Firebase Emulator ONLY (demo-medscan-step123 on port 8185 / 9198)
 * Primary demo-medscan-local and production medscan-bed48 are strictly protected.
 */

import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';

// Strict fail-closed environment preflight
const targetProject = process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT;
const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST;
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;

console.log('--- STEP 123 ISOLATED PREFLIGHT CHECK ---');
console.log(`Target Project: ${targetProject}`);
console.log(`Firestore Host: ${firestoreHost}`);
console.log(`Auth Host:      ${authHost}`);

if (targetProject !== 'demo-medscan-step123') {
  throw new Error(`CRITICAL ABORT: Expected project 'demo-medscan-step123', got '${targetProject}'. Refusing to proceed.`);
}
if (firestoreHost !== '127.0.0.1:8185') {
  throw new Error(`CRITICAL ABORT: Expected Firestore port 8185, got '${firestoreHost}'. Refusing to proceed.`);
}
if (authHost !== '127.0.0.1:9198') {
  throw new Error(`CRITICAL ABORT: Expected Auth port 9198, got '${authHost}'. Refusing to proceed.`);
}
if (targetProject.includes('medscan-bed48') || targetProject.includes('demo-medscan-local')) {
  throw new Error('CRITICAL ABORT: Protected environment targeted. Aborting!');
}

import { getAdminFirestore } from '../lib/firebase/admin.ts';
import { submitMedicine, reviewMedicineSubmission } from '../services/medicine-submission.service.ts';

describe('Step 123: Isolated End-to-End Approval Lifecycle & Cross-Platform Integrity', () => {
  const db = getAdminFirestore();

  const companyId = 'comp_step123_pharma';
  const companyUserUid = 'usr_step123_company';
  const adminUid = 'usr_step123_admin';
  const viewerUid = 'usr_step123_viewer';
  const otherCompanyUserUid = 'usr_step123_other';
  const otherCompanyId = 'comp_step123_other';

  let createdSubmissionId = '';

  before(async () => {
    const now = new Date().toISOString();

    // 1A. Synthetic approved company
    await db.collection('companies').doc(companyId).set({
      id: companyId,
      companyName: 'Step123 BioPharma Labs',
      registrationNumber: 'REG-STEP123-2026',
      contactEmail: 'regulatory@step123.local',
      status: 'approved',
      ownerId: companyUserUid,
      createdAt: now,
      updatedAt: now,
    });

    // 1B. Company regulatory officer
    await db.collection('users').doc(companyUserUid).set({
      id: companyUserUid,
      email: 'regulatory@step123.local',
      displayName: 'Step123 Regulatory Officer',
      platformRole: 'company_user',
      companyId: companyId,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection('companies').doc(companyId).collection('members').doc(companyUserUid).set({
      userId: companyUserUid,
      companyId: companyId,
      companyRole: 'regulatory_officer',
      joinedAt: now,
    });

    // 1C. Company viewer (for negative test)
    await db.collection('users').doc(viewerUid).set({
      id: viewerUid,
      email: 'viewer@step123.local',
      displayName: 'Step123 Viewer',
      platformRole: 'company_user',
      companyId: companyId,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection('companies').doc(companyId).collection('members').doc(viewerUid).set({
      userId: viewerUid,
      companyId: companyId,
      companyRole: 'viewer',
      joinedAt: now,
    });

    // 1D. Admin user
    await db.collection('users').doc(adminUid).set({
      id: adminUid,
      email: 'admin@step123.drap.gov.pk',
      displayName: 'DRAP Step123 Admin',
      platformRole: 'admin',
      createdAt: now,
      updatedAt: now,
    });

    // 1E. Unaffiliated company user (for multi-tenant test)
    await db.collection('companies').doc(otherCompanyId).set({
      id: otherCompanyId,
      companyName: 'Other Pharma Ltd',
      status: 'approved',
      ownerId: otherCompanyUserUid,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection('users').doc(otherCompanyUserUid).set({
      id: otherCompanyUserUid,
      email: 'other@step123.local',
      displayName: 'Other Company User',
      platformRole: 'company_user',
      companyId: otherCompanyId,
      createdAt: now,
      updatedAt: now,
    });

    await db.collection('companies').doc(otherCompanyId).collection('members').doc(otherCompanyUserUid).set({
      userId: otherCompanyUserUid,
      companyId: otherCompanyId,
      companyRole: 'regulatory_officer',
      joinedAt: now,
    });
  });

  it('1. Company User Submits Medicine -> Status is pending and absent from official /medicines', async () => {
    const input = {
      brandName: 'FYP Step123 Test Medicine',
      medicineName: 'FYP Step123 Test Medicine 500mg Tablets',
      companyName: 'Step123 BioPharma Labs',
      genericName: 'Paracetamol',
      strength: '500mg',
      dosageForm: 'Tablet',
      registrationInfo: 'REG-123456',
      referencePrice: 3.20,
      packSize: '100s',
      indications: 'Pain and fever relief in adults and children.',
      storageCondition: 'Store below 30°C in a dry place.',
      precautions: 'Do not exceed 4000mg in 24 hours.',
      description: 'Step 123 synthetic bioequivalent paracetamol formulation.',
    };

    const submission = await submitMedicine({
      companyId,
      actorUid: companyUserUid,
      input,
    });

    assert.ok(submission.id, 'Submission must return an ID');
    createdSubmissionId = submission.id;
    assert.equal(submission.status, 'pending');
    assert.equal(submission.companyId, companyId);
    assert.equal(submission.referencePrice, 3.20);
    assert.equal(typeof submission.referencePrice, 'number');

    // Verify document in /medicine_submissions
    const subDoc = await db.collection('medicine_submissions').doc(submission.id).get();
    assert.ok(subDoc.exists, 'Document must exist in /medicine_submissions');
    assert.equal(subDoc.data()?.status, 'pending');

    // Crucially: /medicines must NOT contain this record before admin approval
    const medDoc = await db.collection('medicines').doc(submission.id).get();
    assert.equal(medDoc.exists, false, 'Pending medicine MUST NOT be present in official /medicines catalog');

    // Verify audit log
    const auditSnaps = await db.collection('audit_logs')
      .where('targetId', '==', submission.id)
      .where('action', '==', 'MEDICINE_SUBMISSION_CREATED')
      .get();
    assert.equal(auditSnaps.docs.length, 1);
    assert.equal(auditSnaps.docs[0].data()?.actorUid, companyUserUid);
  });

  it('2. Negative Access Controls -> Unauthorized role and cross-tenant rejected', async () => {
    // Viewer role rejection
    await assert.rejects(
      async () => {
        await submitMedicine({
          companyId,
          actorUid: viewerUid,
          input: {
            brandName: 'Unauthorized Med',
            medicineName: 'Unauthorized Med 10mg',
            companyName: 'Step123 BioPharma Labs',
            genericName: 'Placebo',
            strength: '10mg',
            dosageForm: 'Tablet',
            registrationInfo: 'REG-999999',
            referencePrice: 10.0,
            packSize: '10s',
            indications: 'None',
            storageCondition: 'None',
            precautions: 'None',
            description: 'Unauthorized test',
          },
        });
      },
      /is not authorized to submit medicines/
    );

    // Cross-tenant rejection
    await assert.rejects(
      async () => {
        await submitMedicine({
          companyId,
          actorUid: otherCompanyUserUid,
          input: {
            brandName: 'Cross Tenant Med',
            medicineName: 'Cross Tenant Med 10mg',
            companyName: 'Other Pharma Ltd',
            genericName: 'Placebo',
            strength: '10mg',
            dosageForm: 'Tablet',
            registrationInfo: 'REG-888888',
            referencePrice: 15.0,
            packSize: '10s',
            indications: 'None',
            storageCondition: 'None',
            precautions: 'None',
            description: 'Cross tenant test',
          },
        });
      },
      /is not a member of company/
    );
  });

  it('3. Admin Approves Submission -> Published atomically to /medicines with mobile schema', async () => {
    const reviewed = await reviewMedicineSubmission({
      submissionId: createdSubmissionId,
      adminUid,
      adminRole: 'admin',
      input: { status: 'approved' },
    });

    assert.equal(reviewed.status, 'approved');
    assert.equal(reviewed.reviewedBy, adminUid);
    assert.ok(reviewed.reviewedAt);

    // Verify official medicine record in /medicines
    const medDoc = await db.collection('medicines').doc(createdSubmissionId).get();
    assert.ok(medDoc.exists, 'Approved medicine MUST now exist in official /medicines catalog');
    const medData = medDoc.data();
    assert.equal(medData?.id, createdSubmissionId);
    assert.equal(medData?.brandName, 'FYP Step123 Test Medicine');
    assert.equal(medData?.medicineName, 'FYP Step123 Test Medicine 500mg Tablets');
    assert.equal(medData?.genericName, 'Paracetamol');
    assert.equal(medData?.strength, '500mg');
    assert.equal(medData?.dosageForm, 'Tablet');
    assert.equal(medData?.referencePrice, 3.20);
    assert.equal(typeof medData?.referencePrice, 'number', 'referencePrice must remain a number/double');
    assert.equal(medData?.manufacturerId, companyId, 'manufacturerId must match companyId');
    assert.equal(medData?.companyName, 'Step123 BioPharma Labs');
    assert.equal(medData?.status, 'approved');

    // Verify approval audit log
    const auditSnaps = await db.collection('audit_logs')
      .where('targetId', '==', createdSubmissionId)
      .where('action', '==', 'MEDICINE_SUBMISSION_APPROVED')
      .get();
    assert.equal(auditSnaps.docs.length, 1);
    const auditLog = auditSnaps.docs[0].data();
    assert.equal(auditLog?.actorUid, adminUid);
    assert.equal(auditLog?.actorRole, 'admin');
    assert.equal(auditLog?.metadata?.publishedToMedicines, true);
  });

  it('4. Idempotency Check -> Duplicate approval on approved submission throws error', async () => {
    await assert.rejects(
      async () => {
        await reviewMedicineSubmission({
          submissionId: createdSubmissionId,
          adminUid,
          adminRole: 'admin',
          input: { status: 'approved' },
        });
      },
      /is already approved/
    );
  });

  it('5. Rejection Workflow -> Document marked rejected with reason and never exposed in /medicines', async () => {
    const input2 = {
      brandName: 'FYP Step123 Rejected Suspension',
      medicineName: 'FYP Step123 Rejected Suspension 250mg',
      companyName: 'Step123 BioPharma Labs',
      genericName: 'Paracetamol',
      strength: '250mg/5ml',
      dosageForm: 'Suspension',
      registrationInfo: 'REG-REF-777',
      referencePrice: 4.50,
      packSize: '60ml',
      indications: 'Fever',
      storageCondition: 'Room temp',
      precautions: 'None',
      description: 'Rejection test medicine',
    };

    const sub2 = await submitMedicine({
      companyId,
      actorUid: companyUserUid,
      input: input2,
    });

    const reviewed2 = await reviewMedicineSubmission({
      submissionId: sub2.id,
      adminUid,
      adminRole: 'admin',
      input: {
        status: 'rejected',
        rejectionReason: 'Stability data incomplete for tropical zone IVb',
      },
    });

    assert.equal(reviewed2.status, 'rejected');
    assert.equal(reviewed2.rejectionReason, 'Stability data incomplete for tropical zone IVb');

    // Verify /medicines does NOT contain rejected medicine
    const medDoc2 = await db.collection('medicines').doc(sub2.id).get();
    assert.equal(medDoc2.exists, false, 'Rejected medicine MUST NEVER be published to /medicines');

    // Verify rejection audit log
    const auditSnaps = await db.collection('audit_logs')
      .where('targetId', '==', sub2.id)
      .where('action', '==', 'MEDICINE_SUBMISSION_REJECTED')
      .get();
    assert.equal(auditSnaps.docs.length, 1);
  });
});
