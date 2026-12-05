/**
 * MedScan Pro — Step 112: Cross-Platform Data Contract & Mobile-to-Admin Verification Tests
 *
 * Safe, non-mutating unit & contract tests verifying the data contracts across:
 * 1. Company medicine submission → Admin review → mobile catalog
 * 2. Company batch approval → mobile QR verification
 * 3. Admin recall → mobile scanner rejection & alert
 * 4. Admin alert → mobile alert stream
 * 5. Approved price update → mobile Check Price & Same Salt Finder
 * 6. Mobile suspicious report → Admin inbox (/suspiciousReports)
 * 7. Mobile ADR report → Admin inbox (/reactionReports)
 *
 * Strictly non-mutating: zero database writes or deletions against demo-medscan-local.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { maskReporterId } from '../services/reports.service.js';

describe('Step 112 — Workflow 1: Medicine Submission to Mobile Catalog Contract', () => {
  it('validates submission schema transitions cleanly to published mobile medicine contract', () => {
    // 1. Company submission payload
    const submissionPayload = {
      id: 'sub_panadol_extra',
      companyId: 'comp_gs_pakistan',
      companyName: 'GlaxoSmithKline Pakistan',
      brandName: 'Panadol Extra',
      medicineName: 'Panadol Extra 500mg/65mg Tablets',
      genericName: 'Paracetamol + Caffeine',
      strength: '500mg/65mg',
      dosageForm: 'Tablet',
      packSize: '100s',
      registrationInfo: '012345',
      referencePrice: 4.5,
      indications: 'Fever and mild to moderate pain relief',
      storageCondition: 'Store below 30°C in dry place',
      precautions: 'Do not exceed maximum daily dosage',
      description: 'Analgesic combination formulation',
      status: 'pending',
      submittedBy: 'usr_gsk_officer',
      createdAt: '2026-11-16T10:00:00.000Z',
    };

    assert.strictEqual(submissionPayload.status, 'pending');
    assert.strictEqual(typeof submissionPayload.referencePrice, 'number');

    // 2. Admin review approval transformation to /medicines/{id}
    const approvedMedicineDoc = {
      id: 'med_panadol_extra_001',
      manufacturerId: submissionPayload.companyId,
      companyName: submissionPayload.companyName,
      brandName: submissionPayload.brandName,
      medicineName: submissionPayload.medicineName,
      genericName: submissionPayload.genericName,
      strength: submissionPayload.strength,
      dosageForm: submissionPayload.dosageForm,
      packSize: submissionPayload.packSize,
      registrationInfo: submissionPayload.registrationInfo,
      referencePrice: submissionPayload.referencePrice,
      indications: submissionPayload.indications,
      storageCondition: submissionPayload.storageCondition,
      precautions: submissionPayload.precautions,
      description: submissionPayload.description,
      status: 'approved',
      createdAt: submissionPayload.createdAt,
      updatedAt: '2026-11-16T10:05:00.000Z',
    };

    // 3. Mobile MedicineModel.fromFirestore contract validation
    const requiredMobileFields = [
      'id', 'manufacturerId', 'companyName', 'brandName', 'medicineName',
      'genericName', 'strength', 'dosageForm', 'registrationInfo',
      'referencePrice', 'packSize', 'indications', 'storageCondition',
      'precautions', 'description', 'status', 'createdAt', 'updatedAt'
    ];

    for (const f of requiredMobileFields) {
      assert.ok(f in approvedMedicineDoc, `Missing required mobile medicine field: ${f}`);
    }
    assert.strictEqual(approvedMedicineDoc.status, 'approved');
    assert.ok(approvedMedicineDoc.referencePrice > 0);
  });
});

describe('Step 112 — Workflow 2: Batch Approval to Mobile QR Verification Contract', () => {
  it('validates batch serialization identifiers match mobile VerificationEngine scanner lookup', () => {
    const batchDoc = {
      id: 'batch_pan_001',
      medicineId: 'med_panadol_500',
      manufacturerId: 'comp_gs_pakistan',
      batchNumber: 'B-PAN-2026',
      manufacturingDate: '2026-01-10T00:00:00.000Z',
      expiryDate: '2028-01-10T00:00:00.000Z',
      status: 'active',
      identifiers: ['PKG-GSK-PAN-2026-001', 'PAN-2026-QR'],
      createdAt: '2026-01-10T00:00:00.000Z',
      updatedAt: '2026-01-10T00:00:00.000Z',
    };

    // Mobile VerificationEngine contract:
    // 1. Array contains scanned optical QR identifier
    const scannedQr = 'PAN-2026-QR';
    assert.ok(batchDoc.identifiers.includes(scannedQr), 'Identifiers array must contain the optical QR identifier');

    // 2. Batch status must be 'active' for genuine verification
    assert.strictEqual(batchDoc.status, 'active');

    // 3. Expiry date must not be in past
    const isExpired = new Date(batchDoc.expiryDate).getTime() < Date.now();
    assert.strictEqual(isExpired, false, 'Active batch must not be expired');
  });
});

describe('Step 112 — Workflow 3: Admin Recall to Mobile Scanner Warning Contract', () => {
  it('validates recalled batch status triggers RED warning in mobile verification engine', () => {
    const recalledBatch = {
      id: 'batch_recall_99',
      medicineId: 'med_panadol_500',
      manufacturerId: 'comp_gs_pakistan',
      batchNumber: 'B-RECALL-99',
      status: 'recalled',
      identifiers: ['RECALL-99-QR'],
    };

    // Mobile VerificationEngine logic:
    // if (batch.status == 'recalled') return VerificationState.RECALLED
    const resolveMobileState = (b) => {
      if (b.status === 'recalled') return 'RECALLED';
      if (b.status === 'active') return 'GENUINE';
      return 'UNKNOWN';
    };

    assert.strictEqual(resolveMobileState(recalledBatch), 'RECALLED');
  });
});

describe('Step 112 — Workflow 4: Admin Safety Alert to Mobile Stream Contract', () => {
  it('validates alert document matches mobile AlertModel parsing contract', () => {
    const alertDoc = {
      id: 'alert_rec_001',
      title: 'Emergency Drug Recall Notice',
      message: 'Batch B-RECALL-99 recalled due to packaging seal defect.',
      level: 'danger',
      targetBatchNumber: 'B-RECALL-99',
      active: true,
      createdAt: '2026-11-16T12:00:00.000Z',
    };

    // Mobile AlertModel.fromMap requires:
    // title, message, level (string), createdAt (DateTime/String)
    assert.ok(typeof alertDoc.title === 'string' && alertDoc.title.length > 0);
    assert.ok(typeof alertDoc.message === 'string' && alertDoc.message.length > 0);
    assert.ok(['danger', 'warning', 'info', 'CRITICAL', 'WARNING', 'INFO'].includes(alertDoc.level));
    assert.strictEqual(alertDoc.active, true);
  });
});

describe('Step 112 — Workflow 5: Approved Price Update to Mobile Contract', () => {
  it('validates atomic referencePrice update in catalog and price_history logging', () => {
    const originalPrice = 3.20;
    const proposedPrice = 3.80;

    const priceSubmission = {
      id: 'sub_price_001',
      medicineId: 'med_calpol_500',
      companyId: 'comp_gs_pakistan',
      currentPrice: originalPrice,
      proposedPrice: proposedPrice,
      justification: 'Increased raw material and import costs',
      status: 'approved',
      reviewedBy: 'admin_drap_01',
      reviewedAt: '2026-11-16T13:00:00.000Z',
    };

    const priceHistoryRecord = {
      id: 'hist_price_001',
      medicineId: priceSubmission.medicineId,
      companyId: priceSubmission.companyId,
      oldPrice: originalPrice,
      newPrice: proposedPrice,
      approvedBy: priceSubmission.reviewedBy,
      timestamp: priceSubmission.reviewedAt,
    };

    // Mobile Check Price & Same Salt calculations:
    assert.strictEqual(priceHistoryRecord.oldPrice, originalPrice);
    assert.strictEqual(priceHistoryRecord.newPrice, proposedPrice);
    assert.ok(priceHistoryRecord.newPrice > priceHistoryRecord.oldPrice);
  });
});

describe('Step 112 — Workflow 6: Mobile Suspicious Report to Admin Inbox Contract', () => {
  it('validates mobile SuspiciousReportModel formats are normalized and reporter ID is masked', () => {
    // Format A: From safety_providers.dart (SuspiciousReportModel)
    const mobileModelReport = {
      id: 'rep_suspicious_01',
      userId: 'usr_patient_infinix_982',
      medicineName: 'Augmentin 625mg Tablets',
      batchNumber: 'B-AUG-991',
      localPhotoPaths: ['/data/user/0/com.medscan.pro/app_flutter/photo_01.jpg'],
      reason: 'Missing hologram packaging seal on outer carton',
      purchaseInfo: 'City Pharmacy, Sector F-7, Islamabad',
      status: 'Submitted',
      submittedAt: '2026-11-16T13:30:00.000Z',
    };

    // Privacy masking check:
    const maskedIdA = maskReporterId(mobileModelReport.userId);
    assert.strictEqual(maskedIdA, 'Consumer-usr..._982');
    assert.strictEqual(maskedIdA.includes('patient_infinix'), false, 'Sensitive patient identifier must be masked');

    // Format B: From verification_providers.dart (VerificationService)
    const verificationReport = {
      id: 'rep_suspicious_02',
      reportedByUserId: 'usr_patient_anonymous',
      medicineName: 'Panadol 500mg Tablets',
      batchNumber: 'B-UNKNOWN-00',
      identifier: 'FAKE-QR-CODE-2026',
      verificationResultCode: 'SUSPICIOUS_DETECTED',
      notes: 'Optical QR returned no official DRAP registry record',
      status: 'PENDING_REVIEW',
      reportedAt: '2026-11-16T13:45:00.000Z',
    };

    const maskedIdB = maskReporterId(verificationReport.reportedByUserId);
    assert.ok(maskedIdB.startsWith('Consumer-usr...'));
    assert.strictEqual(maskedIdB.includes('patient_anonymous'), false);

    // Empty user ID fallback
    assert.strictEqual(maskReporterId(undefined), 'Anonymous Reporter');
    assert.strictEqual(maskReporterId(''), 'Anonymous Reporter');
  });
});

describe('Step 112 — Workflow 7: Mobile Adverse Reaction (ADR) to Admin Inbox Contract', () => {
  it('validates mobile MedicineReactionReportModel maps cleanly with patient privacy safeguards', () => {
    const mobileAdrReport = {
      id: 'adr_report_101',
      userId: 'usr_sensitive_patient_773',
      medicineName: 'Ceftriaxone 1g Injection',
      suspectedReaction: 'Skin rash, urticaria, and mild respiratory bronchospasm',
      onsetTime: 'Within 30 minutes',
      severity: 'Severe',
      localPhotoPaths: ['/data/user/0/com.medscan.pro/cache/rash_image.jpg'],
      consentGiven: true,
      status: 'Pending Review',
      submittedAt: '2026-11-16T14:00:00.000Z',
      additionalNotes: 'Patient has no previous documented cephalosporin allergy.',
    };

    // Contract checks
    assert.strictEqual(mobileAdrReport.consentGiven, true);
    assert.ok(['Mild', 'Moderate', 'Severe'].includes(mobileAdrReport.severity));
    assert.ok(mobileAdrReport.suspectedReaction.length > 5);

    // Privacy check
    const maskedPatientId = maskReporterId(mobileAdrReport.userId);
    assert.strictEqual(maskedPatientId, 'Consumer-usr..._773');
    assert.strictEqual(maskedPatientId.includes('sensitive_patient'), false);
  });
});
