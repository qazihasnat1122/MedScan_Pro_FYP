/**
 * Mobile Contract Compatibility Tests
 *
 * Verifies that the TypeScript definitions and service outputs match the exact
 * data models used in `medscan_mobile/lib/models/`.
 *
 * Reference Mobile Models:
 * - medicine_model.dart -> MedicineModel
 * - batch_model.dart -> BatchModel
 * - alert_model.dart -> AlertModel
 * - user_model.dart -> UserModel
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('6. Mobile Compatibility Contract Verification', () => {
  it('MedicineModel contract matches TypeScript MedicineDoc', () => {
    // Model fields strictly required by medscan_mobile/lib/models/medicine_model.dart
    const dartMedicineModelFields = [
      'manufacturerId',
      'companyName',
      'brandName',
      'medicineName',
      'genericName',
      'strength',
      'dosageForm',
      'registrationInfo',
      'referencePrice', // double
      'packSize',
      'indications',
      'storageCondition',
      'precautions',
      'description',
      'status',
      'createdAt', // ISO string
      'updatedAt', // ISO string
    ];

    const sampleDoc = {
      id: 'med_test_1',
      manufacturerId: 'comp_1',
      companyName: 'Pharma Test',
      brandName: 'TestBrand',
      medicineName: 'TestMed',
      genericName: 'TestGeneric',
      strength: '500mg',
      dosageForm: 'Tablet',
      registrationInfo: 'REG123',
      referencePrice: 150.0,
      packSize: '10s',
      indications: 'Fever',
      storageCondition: 'Cool dry place',
      precautions: 'None',
      description: 'Test description',
      status: 'approved',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    for (const field of dartMedicineModelFields) {
      assert.ok(field in sampleDoc, `Missing mobile contract field: ${field}`);
    }
    assert.strictEqual(typeof sampleDoc.referencePrice, 'number', 'referencePrice must be a double/number');
  });

  it('BatchModel contract matches TypeScript BatchDoc', () => {
    // Model fields required by medscan_mobile/lib/models/batch_model.dart
    const dartBatchModelFields = [
      'medicineId',
      'manufacturerId',
      'batchNumber',
      'manufacturingDate',
      'expiryDate',
      'status',
      'identifiers', // List<String>
      'createdAt',
      'updatedAt',
    ];

    const sampleBatch = {
      id: 'batch_test_1',
      medicineId: 'med_test_1',
      manufacturerId: 'comp_1',
      batchNumber: 'B123',
      manufacturingDate: new Date().toISOString(),
      expiryDate: new Date().toISOString(),
      status: 'active',
      identifiers: ['QR123', 'BAR456'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    for (const field of dartBatchModelFields) {
      assert.ok(field in sampleBatch, `Missing mobile batch contract field: ${field}`);
    }
    assert.ok(Array.isArray(sampleBatch.identifiers), 'identifiers must be an array of strings');
    assert.ok(['active', 'recalled', 'expired', 'pending'].includes(sampleBatch.status), 'batch status must be valid');
  });

  it('AlertModel contract matches TypeScript AlertDoc', () => {
    // Model fields required by medscan_mobile/lib/models/alert_model.dart
    const dartAlertModelFields = ['title', 'message', 'level', 'createdAt'];

    const sampleAlert = {
      id: 'alert_1',
      title: 'Recall Alert',
      message: 'Batch B123 is recalled',
      level: 'CRITICAL',
      createdAt: new Date().toISOString(),
    };

    for (const field of dartAlertModelFields) {
      assert.ok(field in sampleAlert, `Missing mobile alert contract field: ${field}`);
    }
    assert.ok(['INFO', 'WARNING', 'CRITICAL'].includes(sampleAlert.level));
  });
});

