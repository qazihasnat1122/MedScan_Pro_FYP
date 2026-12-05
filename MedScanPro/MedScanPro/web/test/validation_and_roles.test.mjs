import { describe, it } from 'node:test';
import assert from 'node:assert';
import { MedicineSubmissionSchema, MedicineReviewSchema } from '../lib/validation/medicine.js';
import { CompanyRegistrationSchema, CompanyStatusUpdateSchema } from '../lib/validation/company.js';
import {
  BatchSubmissionSchema,
  BatchReviewSchema,
  PriceSubmissionSchema,
  PriceReviewSchema,
  RecallRequestSchema,
  RecallExecutionSchema,
} from '../lib/validation/batch.js';
import { AlertCreationSchema } from '../lib/validation/alert.js';
import {
  isAdmin,
  isSuperAdmin,
  canManageCompany,
  canSubmitMedicine,
  canSubmitBatch,
  canSubmitPrice,
  canRequestRecall,
} from '../lib/types/roles.js';
import { getSafeRedirectUrl } from '../lib/auth/middleware-utils.js';

describe('1. Medicine Validation Schemas', () => {
  const validMedicine = {
    medicineName: 'Amoxicillin 500mg Capsule',
    genericName: 'Amoxicillin Trihydrate',
    brandName: 'Amoxil',
    companyName: 'GSK Pakistan',
    strength: '500mg',
    dosageForm: 'Capsule',
    registrationInfo: '012345',
    packSize: '20 Capsules',
    indications: 'Bacterial infections',
    storageCondition: 'Store below 25C',
    precautions: 'Penicillin allergy warning',
    description: 'Broad spectrum antibacterial agent',
    referencePrice: 350.5,
  };

  it('valid medicine passes schema', () => {
    const result = MedicineSubmissionSchema.safeParse(validMedicine);
    assert.strictEqual(result.success, true);
    if (result.success) {
      assert.strictEqual(typeof result.data.referencePrice, 'number');
      assert.strictEqual(result.data.referencePrice, 350.5);
    }
  });

  it('missing required medicineName fails schema', () => {
    const invalid = { ...validMedicine, medicineName: '' };
    const result = MedicineSubmissionSchema.safeParse(invalid);
    assert.strictEqual(result.success, false);
  });

  it('negative or zero referencePrice fails schema', () => {
    const invalidZero = { ...validMedicine, referencePrice: 0 };
    const invalidNeg = { ...validMedicine, referencePrice: -10 };
    assert.strictEqual(MedicineSubmissionSchema.safeParse(invalidZero).success, false);
    assert.strictEqual(MedicineSubmissionSchema.safeParse(invalidNeg).success, false);
  });

  it('review schema validates approved and rejected states', () => {
    assert.strictEqual(MedicineReviewSchema.safeParse({ status: 'approved' }).success, true);
    assert.strictEqual(
      MedicineReviewSchema.safeParse({ status: 'rejected', rejectionReason: 'Incomplete documents' }).success,
      true
    );
    assert.strictEqual(MedicineReviewSchema.safeParse({ status: 'invalid' }).success, false);
  });
});

describe('2. Company Validation Schemas', () => {
  const validCompany = {
    companyName: 'Pfizer Laboratories',
    registrationNumber: 'REG-12345-PK',
    address: 'Plot 12, Industrial Area, Karachi',
    contactEmail: 'contact@pfizer.com',
  };

  it('valid company passes schema', () => {
    assert.strictEqual(CompanyRegistrationSchema.safeParse(validCompany).success, true);
  });

  it('invalid email fails registration schema', () => {
    const invalid = { ...validCompany, contactEmail: 'not-an-email' };
    assert.strictEqual(CompanyRegistrationSchema.safeParse(invalid).success, false);
  });

  it('company status update validates pending, approved, suspended, rejected', () => {
    assert.strictEqual(CompanyStatusUpdateSchema.safeParse({ status: 'approved' }).success, true);
    assert.strictEqual(CompanyStatusUpdateSchema.safeParse({ status: 'suspended', reason: 'License expired' }).success, true);
    assert.strictEqual(CompanyStatusUpdateSchema.safeParse({ status: 'unknown' }).success, false);
  });
});

describe('3. Batch & Price & Recall Validation Schemas', () => {
  it('valid batch submission passes', () => {
    const validBatch = {
      batchNumber: 'B-99881',
      medicineId: 'med-123',
      identifiers: ['QR-123456', 'BAR-7890'],
      manufacturingDate: '2026-01-01T00:00:00.000Z',
      expiryDate: '2028-01-01T00:00:00.000Z',
    };
    const res = BatchSubmissionSchema.safeParse(validBatch);
    assert.strictEqual(res.success, true);
  });

  it('batch with empty identifiers fails', () => {
    const invalid = {
      batchNumber: 'B-99881',
      medicineId: 'med-123',
      identifiers: [],
      manufacturingDate: '2026-01-01T00:00:00.000Z',
      expiryDate: '2028-01-01T00:00:00.000Z',
    };
    assert.strictEqual(BatchSubmissionSchema.safeParse(invalid).success, false);
  });

  it('price submission schema requires positive price', () => {
    assert.strictEqual(PriceSubmissionSchema.safeParse({ medicineId: 'm1', proposedPrice: 150 }).success, true);
    assert.strictEqual(PriceSubmissionSchema.safeParse({ medicineId: 'm1', proposedPrice: 0 }).success, false);
  });

  it('recall request requires batchId and reason', () => {
    assert.strictEqual(
      RecallRequestSchema.safeParse({ batchId: 'b1', medicineId: 'm1', reason: 'Contamination detected' }).success,
      true
    );
    assert.strictEqual(RecallRequestSchema.safeParse({ batchId: 'b1', medicineId: 'm1', reason: 'no' }).success, false);
  });
});

describe('4. Alert Validation Schema (Mobile-Compatible)', () => {
  it('alert creation validates title, message, and level enum', () => {
    assert.strictEqual(
      AlertCreationSchema.safeParse({ title: 'Safety Recall', message: 'Batch recalled', level: 'CRITICAL' }).success,
      true
    );
    assert.strictEqual(
      AlertCreationSchema.safeParse({ title: 'Advisory', message: 'Seasonal notice', level: 'INFO' }).success,
      true
    );
    assert.strictEqual(
      AlertCreationSchema.safeParse({ title: 'Notice', message: 'Test', level: 'UNKNOWN' }).success,
      false
    );
  });
});

describe('5. Role Authorization & Isolation Helpers', () => {
  it('identifies platform admin and super_admin', () => {
    assert.strictEqual(isAdmin('admin'), true);
    assert.strictEqual(isAdmin('super_admin'), true);
    assert.strictEqual(isAdmin('consumer'), false);
    assert.strictEqual(isAdmin('company_user'), false);
    assert.strictEqual(isSuperAdmin('super_admin'), true);
    assert.strictEqual(isSuperAdmin('admin'), false);
  });

  it('enforces company permissions by role', () => {
    assert.strictEqual(canManageCompany('company_owner'), true);
    assert.strictEqual(canManageCompany('company_admin'), true);
    assert.strictEqual(canManageCompany('viewer'), false);

    assert.strictEqual(canSubmitMedicine('regulatory_officer'), true);
    assert.strictEqual(canSubmitMedicine('viewer'), false);

    assert.strictEqual(canSubmitBatch('quality_officer'), true);
    assert.strictEqual(canSubmitBatch('viewer'), false);

    assert.strictEqual(canRequestRecall('regulatory_officer'), true);
    assert.strictEqual(canRequestRecall('quality_officer'), true);
    assert.strictEqual(canRequestRecall('viewer'), false);
  });
});

describe('6. Safe Redirect Resolution & 0.0.0.0 Sanitization', () => {
  it('normalizes 0.0.0.0:3000 to localhost:3000 when host header is missing or 0.0.0.0', () => {
    const mockReq = {
      url: 'http://0.0.0.0:3000/api/auth/stale',
      headers: new Headers(),
    };
    const resolved = getSafeRedirectUrl('/login?session=expired', mockReq);
    assert.strictEqual(resolved.hostname, 'localhost');
    assert.strictEqual(resolved.port, '3000');
    assert.strictEqual(resolved.pathname, '/login');
    assert.strictEqual(resolved.searchParams.get('session'), 'expired');
    assert.strictEqual(resolved.toString(), 'http://localhost:3000/login?session=expired');
  });

  it('normalizes 0.0.0.0 to public host header (e.g. LAN IP 192.168.100.8:3000)', () => {
    const mockReq = {
      url: 'http://0.0.0.0:3000/company',
      headers: new Headers({ host: '192.168.100.8:3000' }),
    };
    const resolved = getSafeRedirectUrl('/login', mockReq);
    assert.strictEqual(resolved.hostname, '192.168.100.8');
    assert.strictEqual(resolved.port, '3000');
    assert.strictEqual(resolved.pathname, '/login');
    assert.strictEqual(resolved.toString(), 'http://192.168.100.8:3000/login');
  });

  it('normalizes 0.0.0.0 with x-forwarded-host header if present behind reverse proxy', () => {
    const mockReq = {
      url: 'http://0.0.0.0:3000/admin',
      headers: new Headers({
        host: '0.0.0.0:3000',
        'x-forwarded-host': 'medscan.demo.local:3000',
      }),
    };
    const resolved = getSafeRedirectUrl('/dashboard', mockReq);
    assert.strictEqual(resolved.hostname, 'medscan.demo.local');
    assert.strictEqual(resolved.port, '3000');
    assert.strictEqual(resolved.pathname, '/dashboard');
  });

  it('preserves valid standard request hosts (e.g. localhost:3000)', () => {
    const mockReq = {
      url: 'http://localhost:3000/admin',
      headers: new Headers({ host: 'localhost:3000' }),
    };
    const resolved = getSafeRedirectUrl('/login', mockReq);
    assert.strictEqual(resolved.hostname, 'localhost');
    assert.strictEqual(resolved.port, '3000');
    assert.strictEqual(resolved.pathname, '/login');
  });
});


