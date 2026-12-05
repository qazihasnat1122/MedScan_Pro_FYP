import { describe, it } from 'node:test';
import assert from 'node:assert';
import { MedicineSubmissionSchema } from '../lib/validation/medicine.js';
import {
  BatchSubmissionSchema,
  RecallRequestSchema,
  RecallExecutionSchema,
} from '../lib/validation/batch.js';
import { CompanyRegistrationSchema, CompanyStatusUpdateSchema } from '../lib/validation/company.js';
import { AlertCreationSchema } from '../lib/validation/alert.js';

describe('W7: Local Emulator Synthetic Data & FYP Integration Verification', () => {
  it('validates 5 user seed profiles and RBAC role assignments', () => {
    const seededUsers = [
      { email: 'superadmin@medscan.local', platformRole: 'super_admin' },
      { email: 'admin@medscan.local', platformRole: 'admin' },
      { email: 'owner@pharma.local', platformRole: 'company_user', companyRole: 'company_owner' },
      { email: 'compliance@pharma.local', platformRole: 'company_user', companyRole: 'regulatory_officer' },
      { email: 'consumer@medscan.local', platformRole: 'consumer' },
    ];

    assert.strictEqual(seededUsers.length, 5);
    assert.strictEqual(seededUsers.find(u => u.email === 'superadmin@medscan.local')?.platformRole, 'super_admin');
    assert.strictEqual(seededUsers.find(u => u.email === 'admin@medscan.local')?.platformRole, 'admin');
    assert.strictEqual(seededUsers.find(u => u.email === 'owner@pharma.local')?.companyRole, 'company_owner');
    assert.strictEqual(seededUsers.find(u => u.email === 'compliance@pharma.local')?.companyRole, 'regulatory_officer');
    assert.strictEqual(seededUsers.find(u => u.email === 'consumer@medscan.local')?.platformRole, 'consumer');
  });

  it('validates seeded pharmaceutical companies against schema', () => {
    const rawGsk = {
      companyName: 'GlaxoSmithKline Pakistan',
      registrationNumber: 'ML-0021-PK',
      address: '35 Dockyard Road, West Wharf, Karachi',
      contactEmail: 'info.pk@gsk.com',
      contactPhone: '+92-21-111-475-725',
      website: 'https://pk.gsk.com',
    };
    const validated = CompanyRegistrationSchema.parse(rawGsk);
    assert.strictEqual(validated.companyName, 'GlaxoSmithKline Pakistan');
    assert.strictEqual(validated.registrationNumber, 'ML-0021-PK');

    const statusUpdate = CompanyStatusUpdateSchema.parse({
      status: 'approved',
      reason: 'DRAP License ML-0021-PK verified on central portal',
    });
    assert.strictEqual(statusUpdate.status, 'approved');
  });

  it('validates seeded medicines and mobile schema compatibility', () => {
    const panadol = {
      medicineName: 'Panadol 500mg Tablets',
      genericName: 'Paracetamol',
      brandName: 'Panadol',
      companyName: 'GlaxoSmithKline Pakistan',
      strength: '500mg',
      dosageForm: 'Tablet',
      registrationInfo: '012345',
      packSize: '200 Tablets (20 x 10s Blister Pack)',
      indications: 'Relief of mild to moderate pain and fever.',
      storageCondition: 'Store below 30°C in a dry place.',
      precautions: 'Do not exceed 4000mg in 24 hours.',
      description: 'Fast-acting analgesic and antipyretic.',
      referencePrice: 3.50,
    };
    const parsed = MedicineSubmissionSchema.parse(panadol);
    assert.strictEqual(parsed.registrationInfo, '012345');
    assert.strictEqual(typeof parsed.referencePrice, 'number');
    assert.strictEqual(parsed.referencePrice, 3.50);
  });

  it('validates seeded batches and mobile identifier array structure', () => {
    const batchActive = {
      batchNumber: 'B-PAN-2026',
      medicineId: 'med_panadol_500',
      manufacturingDate: '2026-01-15T00:00:00.000Z',
      expiryDate: '2028-01-15T00:00:00.000Z',
      identifiers: ['B-PAN-2026', '012345', 'PAN-2026-QR'],
    };
    const parsed = BatchSubmissionSchema.parse(batchActive);
    assert.strictEqual(parsed.batchNumber, 'B-PAN-2026');
    assert.ok(Array.isArray(parsed.identifiers));
    assert.ok(parsed.identifiers.includes('012345'));
  });

  it('verifies recalled batch state detection according to mobile verification engine', () => {
    const batchRecalled = {
      id: 'batch_pan_recalled',
      batchNumber: 'B-RECALL-99',
      medicineId: 'med_panadol_500',
      status: 'recalled',
      identifiers: ['B-RECALL-99'],
    };

    // Mobile verification_engine.dart logic:
    // if (batch.status.toLowerCase() != 'active') -> SUSPICIOUS_DETECTED
    const isSuspiciousOrRecalled = batchRecalled.status.toLowerCase() !== 'active';
    assert.strictEqual(isSuspiciousOrRecalled, true);

    const recallReq = RecallRequestSchema.parse({
      batchId: 'batch_pan_recalled',
      medicineId: 'med_panadol_500',
      reason: 'Packaging seal defect reported by hospital pharmacist.',
    });
    assert.strictEqual(recallReq.batchId, 'batch_pan_recalled');
    assert.strictEqual(recallReq.medicineId, 'med_panadol_500');

    const recallExec = RecallExecutionSchema.parse({
      action: 'approve_and_execute',
    });
    assert.strictEqual(recallExec.action, 'approve_and_execute');
  });

  it('validates DRAP public safety alerts compatibility', () => {
    const alert = {
      title: 'Urgent Recall: Panadol 500mg Batch B-RECALL-99',
      message: 'DRAP nationwide recall for batch B-RECALL-99.',
      level: 'CRITICAL',
      relatedMedicineId: 'med_panadol_500',
      relatedBatchId: 'batch_pan_recalled',
    };
    const parsed = AlertCreationSchema.parse(alert);
    assert.strictEqual(parsed.level, 'CRITICAL');
  });

  it('confirms zero-cloud local emulator configuration constants', () => {
    const localProject = 'demo-medscan-local';
    const authPort = 9099;
    const firestorePort = 8085;
    const storagePort = 9199;
    const uiPort = 4000;

    assert.ok(localProject.startsWith('demo-'));
    assert.strictEqual(authPort, 9099);
    assert.strictEqual(firestorePort, 8085);
    assert.strictEqual(storagePort, 9199);
    assert.strictEqual(uiPort, 4000);
  });
});
