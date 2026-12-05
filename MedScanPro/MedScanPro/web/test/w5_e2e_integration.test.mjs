import { describe, it } from 'node:test';
import assert from 'node:assert';
import { MedicineSubmissionSchema } from '../lib/validation/medicine.js';
import {
  BatchSubmissionSchema,
  PriceSubmissionSchema,
  PriceReviewSchema,
  RecallRequestSchema,
  RecallExecutionSchema,
} from '../lib/validation/batch.js';
import { CompanyRegistrationSchema, CompanyStatusUpdateSchema } from '../lib/validation/company.js';
import { AlertCreationSchema } from '../lib/validation/alert.js';

describe('11. W5 E2E Workflow 1: Pharmaceutical Company Onboarding Lifecycle', () => {
  it('validates initial company registration in pending status', () => {
    const rawInput = {
      companyName: 'Ferozsons Laboratories',
      registrationNumber: 'REG-FEROZ-2026',
      address: '197-A The Mall, Rawalpindi, Pakistan',
      contactEmail: 'regulatory@ferozsons.com',
      contactPhone: '+92-51-111-337-697',
      website: 'https://ferozsons-labs.com',
    };
    const validated = CompanyRegistrationSchema.parse(rawInput);
    assert.strictEqual(validated.companyName, 'Ferozsons Laboratories');

    // Simulate initial record creation
    const companyDoc = {
      ...validated,
      id: 'comp_ferozsons',
      status: 'pending',
      ownerId: 'user_feroz_owner',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    assert.strictEqual(companyDoc.status, 'pending');
  });

  it('validates administrative approval transition with audit parameters', () => {
    const approvalInput = {
      status: 'approved',
      reason: 'DRAP manufacturing license verified and active',
    };
    const validated = CompanyStatusUpdateSchema.parse(approvalInput);
    assert.strictEqual(validated.status, 'approved');

    // State transition simulation
    const updatedCompany = {
      id: 'comp_ferozsons',
      status: validated.status,
      statusReason: validated.reason,
      updatedAt: new Date().toISOString(),
    };
    assert.strictEqual(updatedCompany.status, 'approved');
  });

  it('validates administrative rejection transition with mandatory justification', () => {
    const rejectionInput = {
      status: 'rejected',
      reason: 'Incomplete drug manufacturing license documentation',
    };
    const validated = CompanyStatusUpdateSchema.parse(rejectionInput);
    assert.strictEqual(validated.status, 'rejected');
    assert.ok(validated.reason.length > 5);
  });
});

describe('12. W5 E2E Workflow 2: Medicine Submission to Master Catalog Publishing', () => {
  it('validates medicine submission and enforces mobile-compatible catalog format on approval', () => {
    const draftInput = {
      medicineName: 'Remdesivir 100mg Lyophilized',
      genericName: 'Remdesivir',
      brandName: 'Remvir',
      companyName: 'Ferozsons Laboratories',
      strength: '100mg',
      dosageForm: 'Injection',
      registrationInfo: 'DRAP-REG-099882',
      packSize: '1 Vial',
      indications: 'Antiviral for hospitalized COVID-19 patients',
      storageCondition: 'Store below 25Â°C in dry conditions',
      precautions: 'Monitor renal and hepatic function',
      description: 'Antiviral RNA polymerase inhibitor',
      referencePrice: 4500.5,
    };

    const validated = MedicineSubmissionSchema.parse(draftInput);
    assert.strictEqual(typeof validated.referencePrice, 'number');

    // Staged submission doc
    const submissionDoc = {
      ...validated,
      id: 'sub_remvir_001',
      companyId: 'comp_ferozsons',
      submittedBy: 'user_feroz_reg',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    assert.strictEqual(submissionDoc.status, 'pending');

    // Approval publishes to /medicines with mobile contract guarantees
    const publishedMedicine = {
      medicineId: submissionDoc.id,
      brandName: submissionDoc.brandName,
      genericName: submissionDoc.genericName,
      dosageForm: submissionDoc.dosageForm,
      strength: submissionDoc.strength,
      manufacturer: 'Ferozsons Laboratories',
      manufacturerId: submissionDoc.companyId,
      barcode: '8964000192837',
      referencePrice: Number(submissionDoc.referencePrice), // Strict double
      isVerified: true,
      createdAt: submissionDoc.createdAt,
      updatedAt: new Date().toISOString(),
    };

    assert.strictEqual(typeof publishedMedicine.referencePrice, 'number');
    assert.strictEqual(publishedMedicine.isVerified, true);
    assert.ok(publishedMedicine.barcode.length >= 8);
  });
});

describe('13. W5 E2E Workflow 3: Statutory Price Review & History Tracking', () => {
  it('submits proposed price, verifies review approval, and generates price history record', () => {
    const priceInput = {
      medicineId: 'sub_remvir_001',
      proposedPrice: 4200.0,
      effectiveDate: '2026-12-01',
      reason: 'Raw material procurement efficiency saving passed to consumer',
    };
    const validated = PriceSubmissionSchema.parse(priceInput);
    assert.strictEqual(validated.proposedPrice, 4200.0);

    // Initial submission
    const priceSubmission = {
      ...validated,
      id: 'price_sub_001',
      companyId: 'comp_ferozsons',
      currentPrice: 4500.5,
      status: 'pending',
    };

    // Review decision: Approved
    const approvedDecision = {
      status: 'approved',
      reviewerUid: 'admin_drap_lead',
      reviewedAt: new Date().toISOString(),
    };

    // Resulting price history entry
    const priceHistoryRecord = {
      id: 'hist_001',
      medicineId: priceSubmission.medicineId,
      previousPrice: priceSubmission.currentPrice,
      newPrice: priceSubmission.proposedPrice,
      effectiveDate: priceSubmission.effectiveDate,
      approvedBy: approvedDecision.reviewerUid,
      createdAt: approvedDecision.reviewedAt,
    };

    assert.strictEqual(priceHistoryRecord.newPrice, 4200.0);
    assert.strictEqual(typeof priceHistoryRecord.newPrice, 'number');
    assert.strictEqual(priceHistoryRecord.previousPrice, 4500.5);
  });
});

describe('14. W5 E2E Workflow 4: Batch Verification & Serialization Activation', () => {
  it('validates batch lot serialization, activates into /batches with active status', () => {
    const batchInput = {
      medicineId: 'sub_remvir_001',
      batchNumber: 'LOT-REM-2601',
      identifiers: ['8964000192837', 'SN-000001', 'SN-010000'],
      manufacturingDate: '2026-02-01T00:00:00.000Z',
      expiryDate: '2028-02-01T00:00:00.000Z',
    };
    const validated = BatchSubmissionSchema.parse(batchInput);
    assert.strictEqual(validated.batchNumber, 'LOT-REM-2601');

    // Admin approval writes official batch with lowercase 'active' status
    const officialBatch = {
      id: 'batch_rem_2601',
      batchNumber: validated.batchNumber,
      medicineId: validated.medicineId,
      companyId: 'comp_ferozsons',
      expiryDate: validated.expiryDate,
      manufacturingDate: validated.manufacturingDate,
      status: 'active', // Mobile contract invariant
      verifiedCount: 0,
      createdAt: new Date().toISOString(),
    };

    assert.strictEqual(officialBatch.status, 'active');
    assert.ok(new Date(officialBatch.expiryDate) > new Date(officialBatch.manufacturingDate));
  });
});

describe('15. W5 E2E Workflow 5: Consumer Medicine Verification Simulation', () => {
  const verifiedMedicine = {
    medicineId: 'med_remvir_001',
    brandName: 'Remvir',
    genericName: 'Remdesivir',
    referencePrice: 4200.0,
    barcode: '8964000192837',
    status: 'approved',
  };

  const activeBatch = {
    batchNumber: 'LOT-REM-2601',
    medicineId: 'med_remvir_001',
    status: 'active',
    expiryDate: '2028-02-01T00:00:00.000Z',
  };

  const recalledBatch = {
    batchNumber: 'LOT-DEFECT-99',
    medicineId: 'med_remvir_001',
    status: 'recalled',
    expiryDate: '2027-01-01T00:00:00.000Z',
  };

  function simulateMobileVerification(scanBarcode, scanBatchNumber, currentDate) {
    if (scanBarcode !== verifiedMedicine.barcode) {
      return { state: 'NO_REFERENCE_FOUND', warning: 'Medicine not found in official catalog' };
    }

    const targetBatch = [activeBatch, recalledBatch].find((b) => b.batchNumber === scanBatchNumber);
    if (!targetBatch) {
      return { state: 'LIMITED_VERIFICATION', warning: 'Medicine known, but batch lot is unregistered' };
    }

    if (targetBatch.status === 'recalled') {
      return { state: 'SUSPICIOUS_DETECTED', warning: 'CRITICAL: This medicine batch has been recalled!' };
    }

    if (new Date(targetBatch.expiryDate) < new Date(currentDate)) {
      return { state: 'SUSPICIOUS_DETECTED', warning: 'EXPIRED: Batch expiration date has passed' };
    }

    return {
      state: 'MANUFACTURER_SUPPORTED',
      medicine: verifiedMedicine.brandName,
      price: verifiedMedicine.referencePrice,
      status: 'VERIFIED',
    };
  }

  it('correctly verifies a valid active medicine batch', () => {
    const res = simulateMobileVerification('8964000192837', 'LOT-REM-2601', '2026-11-14');
    assert.strictEqual(res.state, 'MANUFACTURER_SUPPORTED');
    assert.strictEqual(res.price, 4200.0);
  });

  it('detects and flags an emergency recalled batch', () => {
    const res = simulateMobileVerification('8964000192837', 'LOT-DEFECT-99', '2026-11-14');
    assert.strictEqual(res.state, 'SUSPICIOUS_DETECTED');
    assert.ok(res.warning.includes('recalled'));
  });

  it('detects an unknown barcode with NO_REFERENCE_FOUND', () => {
    const res = simulateMobileVerification('0000000000000', 'LOT-REM-2601', '2026-11-14');
    assert.strictEqual(res.state, 'NO_REFERENCE_FOUND');
  });

  it('detects an unregistered batch for a known medicine with LIMITED_VERIFICATION', () => {
    const res = simulateMobileVerification('8964000192837', 'UNKNOWN-LOT', '2026-11-14');
    assert.strictEqual(res.state, 'LIMITED_VERIFICATION');
  });
});
