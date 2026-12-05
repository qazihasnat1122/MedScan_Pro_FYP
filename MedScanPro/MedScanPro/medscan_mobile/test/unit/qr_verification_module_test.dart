import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/models/medicine_model.dart';
import 'package:medscan_mobile/models/batch_model.dart';
import 'package:medscan_mobile/providers/scan_providers.dart';
import 'package:medscan_mobile/services/verification_engine.dart';

MedicineModel createTestMed({
  required String id,
  required String name,
  required String brand,
  required String generic,
  required String strength,
  String mfgId = 'comp_gs_pakistan',
  String company = 'GlaxoSmithKline Pakistan',
  String status = 'approved',
  String regInfo = 'DEMO-REG-001',
}) {
  return MedicineModel(
    medicineId: id,
    manufacturerId: mfgId,
    companyName: company,
    medicineName: name,
    brandName: brand,
    genericName: generic,
    strength: strength,
    dosageForm: 'Tablet',
    registrationInfo: regInfo,
    referencePrice: 15.0,
    description: 'Sample pharmaceutical description for testing.',
    status: status,
    createdAt: DateTime(2026, 1, 1),
    updatedAt: DateTime(2026, 1, 1),
  );
}

void main() {
  group('MedScan Pro — Complete QR Scanning & Medicine Verification Module Tests', () {
    late VerificationEngine engine;

    setUp(() {
      engine = VerificationEngine();
    });

    test('1. Valid Active Batch (Panadol B-PAN-2026 / PAN-2026-QR) verifies GREEN', () {
      final med = createTestMed(
        id: 'med_panadol_500',
        name: 'Panadol 500mg Tablets',
        brand: 'Panadol',
        generic: 'Paracetamol',
        strength: '500mg',
        regInfo: '012345',
      );

      final batch = BatchModel(
        batchId: 'fs_live_batch_pan_2026_01',
        medicineId: 'med_panadol_500',
        manufacturerId: 'comp_gs_pakistan',
        batchNumber: 'B-PAN-2026',
        manufacturingDate: DateTime(2026, 1, 15),
        expiryDate: DateTime(2028, 1, 15),
        status: 'active',
        identifiers: ['B-PAN-2026', '012345', 'PAN-2026-QR'],
        createdAt: DateTime(2026, 1, 20),
        updatedAt: DateTime(2026, 1, 20),
      );

      final scanData = ScanData();
      scanData.extractedBrand = 'Panadol';
      scanData.extractedName = 'Panadol 500mg Tablets';
      scanData.extractedGenericSalt = 'Paracetamol';
      scanData.extractedStrength = '500mg';
      scanData.extractedBarcode = 'PAN-2026-QR';
      scanData.extractedBatch = 'B-PAN-2026';
      scanData.extractedExpiry = '01/2028';
      scanData.fieldConfidences['batch'] = FieldConfidence.high;
      scanData.fieldConfidences['expiry'] = FieldConfidence.high;
      scanData.fieldConfirmedByUser['batch'] = true;
      scanData.fieldConfirmedByUser['expiry'] = true;

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [med],
        matchedBatches: [batch],
        previousScanCount: 1,
      );

      expect(result.state, VerificationState.manufacturerSupported);
      expect(result.verificationStatus, 'Reference matched');
      expect(result.isTrustedSource, isTrue);
      expect(result.mismatchedFields, isEmpty);
      expect(result.matchedFields, contains('Barcode (PAN-2026-QR)'));
      expect(result.matchedFields.any((f) => f.contains('B-PAN-2026')), isTrue);
      expect(result.reasons.any((r) => r.contains('Local Demo Mode')), isTrue);
    });

    test('2. Recalled Batch (Panadol B-RECALL-99 / RECALL-99-QR) triggers RED Safety Warning', () {
      final med = createTestMed(
        id: 'med_panadol_500',
        name: 'Panadol 500mg Tablets',
        brand: 'Panadol',
        generic: 'Paracetamol',
        strength: '500mg',
      );

      final recalledBatch = BatchModel(
        batchId: 'fs_live_batch_pan_recalled',
        medicineId: 'med_panadol_500',
        manufacturerId: 'comp_gs_pakistan',
        batchNumber: 'B-RECALL-99',
        manufacturingDate: DateTime(2025, 10, 1),
        expiryDate: DateTime(2027, 10, 1),
        status: 'recalled',
        identifiers: ['B-RECALL-99', 'RECALL-99-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'RECALL-99-QR';
      scanData.extractedBatch = 'B-RECALL-99';
      scanData.extractedExpiry = '10/2027';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [med],
        matchedBatches: [recalledBatch],
        previousScanCount: 1,
      );

      expect(result.state, VerificationState.suspiciousDetected);
      expect(result.verificationStatus, 'Mismatch detected');
      expect(result.mismatchedFields.any((m) => m.contains('RECALLED')), isTrue);
      expect(result.reasons.any((r) => r.contains('Safety Alert')), isTrue);
    });

    test('3. Expired Batch (Nexum B-NEX-EXP-24 / NEX-EXPIRED-QR) triggers RED Expired Warning', () {
      final med = createTestMed(
        id: 'med_nexum_40',
        name: 'Nexum 40mg Capsules',
        brand: 'Nexum',
        generic: 'Esomeprazole',
        strength: '40mg',
        mfgId: 'comp_getz_pharma',
        company: 'Getz Pharma Pakistan',
      );

      final expiredBatch = BatchModel(
        batchId: 'fs_live_batch_nex_expired',
        medicineId: 'med_nexum_40',
        manufacturerId: 'comp_getz_pharma',
        batchNumber: 'B-NEX-EXP-24',
        manufacturingDate: DateTime(2022, 1, 10),
        expiryDate: DateTime(2024, 1, 10), // Expired
        status: 'active',
        identifiers: ['B-NEX-EXP-24', 'NEX-EXPIRED-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'NEX-EXPIRED-QR';
      scanData.extractedBatch = 'B-NEX-EXP-24';
      scanData.extractedExpiry = '01/2024';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [med],
        matchedBatches: [expiredBatch],
        previousScanCount: 1,
      );

      expect(result.state, VerificationState.suspiciousDetected);
      expect(result.verificationStatus, 'Mismatch detected');
      expect(result.mismatchedFields.any((m) => m.contains('expired')), isTrue);
      expect(result.reasons.any((r) => r.contains('Expired Medication')), isTrue);
    });

    test('4. Unknown / Fake QR identifier returns AMBER Unable to verify (NO_REFERENCE_FOUND)', () {
      final scanData = ScanData();
      scanData.extractedBarcode = 'UNKNOWN-FAKE-QR-999';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [],
        matchedBatches: [],
        previousScanCount: 0,
      );

      expect(result.state, VerificationState.noReferenceFound);
      expect(result.verificationStatus, 'Unable to verify');
      expect(result.isTrustedSource, isFalse);
      expect(result.reasons.any((r) => r.contains('no matching trusted reference')), isTrue);
    });

    test('5. Medicine / Batch ID Mismatch triggers RED Suspicious State', () {
      final med = createTestMed(
        id: 'med_brufen_400',
        name: 'Brufen 400mg Tablets',
        brand: 'Brufen',
        generic: 'Ibuprofen',
        strength: '400mg',
        mfgId: 'comp_abbott_pk',
        company: 'Abbott Laboratories',
      );

      // Batch that belongs to Panadol
      final foreignBatch = BatchModel(
        batchId: 'fs_live_batch_pan_2026_01',
        medicineId: 'med_panadol_500', // CONFLICT
        manufacturerId: 'comp_gs_pakistan',
        batchNumber: 'B-PAN-2026',
        manufacturingDate: DateTime(2026, 1, 15),
        expiryDate: DateTime(2028, 1, 15),
        status: 'active',
        identifiers: ['B-PAN-2026', 'PAN-2026-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'PAN-2026-QR';
      scanData.extractedBatch = 'B-PAN-2026';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [med],
        matchedBatches: [foreignBatch],
        previousScanCount: 1,
      );

      expect(result.state, VerificationState.suspiciousDetected);
      expect(result.verificationStatus, 'Mismatch detected');
      expect(result.mismatchedFields.any((m) => m.contains('Medicine-Batch Link')), isTrue);
    });

    test('6. Manufacturer Mismatch triggers RED Suspicious State', () {
      final med = createTestMed(
        id: 'med_disprin_300',
        name: 'Disprin 300mg Tablets',
        brand: 'Disprin',
        generic: 'Aspirin',
        strength: '300mg',
        mfgId: 'comp_reckitt_pk',
        company: 'Reckitt Benckiser',
      );

      final fakeMfgBatch = BatchModel(
        batchId: 'fs_live_batch_dsp_fake',
        medicineId: 'med_disprin_300',
        manufacturerId: 'comp_unauthorized_lab', // CONFLICT
        batchNumber: 'B-DSP-2026',
        manufacturingDate: DateTime(2026, 1, 10),
        expiryDate: DateTime(2028, 1, 10),
        status: 'active',
        identifiers: ['B-DSP-2026', 'DSP-2026-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'DSP-2026-QR';
      scanData.extractedBatch = 'B-DSP-2026';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [med],
        matchedBatches: [fakeMfgBatch],
        previousScanCount: 1,
      );

      expect(result.state, VerificationState.suspiciousDetected);
      expect(result.verificationStatus, 'Mismatch detected');
      expect(result.mismatchedFields.any((m) => m.contains('Manufacturer Conflict')), isTrue);
    });

    test('7. Unapproved Medicine triggers Regulatory Warning', () {
      final unapprovedMed = createTestMed(
        id: 'med_unapproved_drug',
        name: 'TestMed 500mg',
        brand: 'TestMed',
        generic: 'Sample Chemical',
        strength: '500mg',
        status: 'pending', // NOT approved
      );

      final batch = BatchModel(
        batchId: 'fs_live_batch_test',
        medicineId: 'med_unapproved_drug',
        manufacturerId: 'comp_gs_pakistan',
        batchNumber: 'B-TEST-01',
        manufacturingDate: DateTime(2026, 1, 1),
        expiryDate: DateTime(2028, 1, 1),
        status: 'active',
        identifiers: ['B-TEST-01'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final scanData = ScanData();
      scanData.extractedBatch = 'B-TEST-01';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [unapprovedMed],
        matchedBatches: [batch],
        previousScanCount: 1,
      );

      expect(result.state, VerificationState.suspiciousDetected);
      expect(result.mismatchedFields.any((m) => m.contains('Medicine Status')), isTrue);
      expect(result.reasons.any((r) => r.contains('Regulatory Warning')), isTrue);
    });

    test('8. High Duplicate Scan Count (>5) triggers Clone Anomaly Detection', () {
      final med = createTestMed(
        id: 'med_panadol_500',
        name: 'Panadol 500mg Tablets',
        brand: 'Panadol',
        generic: 'Paracetamol',
        strength: '500mg',
      );

      final batch = BatchModel(
        batchId: 'fs_live_batch_pan_2026_01',
        medicineId: 'med_panadol_500',
        manufacturerId: 'comp_gs_pakistan',
        batchNumber: 'B-PAN-2026',
        manufacturingDate: DateTime(2026, 1, 15),
        expiryDate: DateTime(2028, 1, 15),
        status: 'active',
        identifiers: ['PAN-2026-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'PAN-2026-QR';
      scanData.extractedBatch = 'B-PAN-2026';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [med],
        matchedBatches: [batch],
        previousScanCount: 8, // Abnormal scan count
      );

      expect(result.state, VerificationState.suspiciousDetected);
      expect(result.reasons.any((r) => r.contains('High-frequency scan anomaly')), isTrue);
    });

    test('9. Missing Batch from Optical Scan produces LIMITED_VERIFICATION until confirmed', () {
      final med = createTestMed(
        id: 'med_augmentin_625',
        name: 'Augmentin 625mg Tablets',
        brand: 'Augmentin',
        generic: 'Amoxicillin + Clavulanic Acid',
        strength: '625mg',
      );

      final scanData = ScanData();
      scanData.extractedBrand = 'Augmentin';
      scanData.extractedStrength = '625mg';
      scanData.extractedBatch = ''; // Absent
      scanData.extractedExpiry = ''; // Absent

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [med],
        matchedBatches: [],
        previousScanCount: 0,
      );

      expect(result.state, VerificationState.limitedVerification);
      expect(result.verificationStatus, 'Unable to verify');
      expect(result.isTrustedSource, isFalse);
      expect(result.audit.unresolvedUncertainty.any((u) => u.contains('Batch number was not detected')), isTrue);
    });

    test('10. Printed Package Expiry Conflict with Batch Vault Expiry produces Mismatch Alert', () {
      final med = createTestMed(
        id: 'med_panadol_500',
        name: 'Panadol 500mg Tablets',
        brand: 'Panadol',
        generic: 'Paracetamol',
        strength: '500mg',
      );

      final batch = BatchModel(
        batchId: 'fs_live_batch_pan_2026_01',
        medicineId: 'med_panadol_500',
        manufacturerId: 'comp_gs_pakistan',
        batchNumber: 'B-PAN-2026',
        manufacturingDate: DateTime(2026, 1, 15),
        expiryDate: DateTime(2028, 1, 15), // Vault says 01/2028
        status: 'active',
        identifiers: ['PAN-2026-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'PAN-2026-QR';
      scanData.extractedBatch = 'B-PAN-2026';
      scanData.extractedExpiry = '10/2029'; // CONFLICT: Printed package says 10/2029

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [med],
        matchedBatches: [batch],
        previousScanCount: 1,
      );

      expect(result.state, VerificationState.suspiciousDetected);
      expect(result.mismatchedFields.any((m) => m.contains('Expiry Mismatch')), isTrue);
      expect(result.reasons.any((r) => r.contains('Expiry Date Conflict')), isTrue);
    });

    test('11. All 17 Therapeutic Categories in Demo Suite return MANUFACTURER_SUPPORTED for valid batches', () {
      final sampleCatalog = [
        {'id': 'med_panadol_500', 'name': 'Panadol 500mg Tablets', 'batch': 'B-PAN-2026', 'qr': 'PAN-2026-QR'},
        {'id': 'med_disprin_300', 'name': 'Disprin 300mg Soluble Tablets', 'batch': 'B-DSP-2026', 'qr': 'DSP-2026-QR'},
        {'id': 'med_brufen_400', 'name': 'Brufen 400mg Tablets', 'batch': 'B-BRU-2026', 'qr': 'BRU-2026-QR'},
        {'id': 'med_augmentin_625', 'name': 'Augmentin 625mg Tablets', 'batch': 'B-AUG-2026', 'qr': 'AUG-2026-QR'},
        {'id': 'med_azomax_500', 'name': 'Azomax 500mg Capsules', 'batch': 'B-AZO-2026', 'qr': 'AZO-2026-QR'},
        {'id': 'med_cipro_500', 'name': 'Cipro 500mg Tablets', 'batch': 'B-CIP-2026', 'qr': 'CIP-2026-QR'},
        {'id': 'med_getryl_2mg', 'name': 'Getryl 2mg Tablets', 'batch': 'B-GET-2026', 'qr': 'GET-2026-QR'},
        {'id': 'med_gluce_500', 'name': 'Glucophage 500mg Tablets', 'batch': 'B-GLU-2026', 'qr': 'GLU-2026-QR'},
        {'id': 'med_concor_5', 'name': 'Concor 5mg Tablets', 'batch': 'B-CNC-2026', 'qr': 'CNC-2026-QR'},
        {'id': 'med_norvasc_5', 'name': 'Norvasc 5mg Tablets', 'batch': 'B-NOR-2026', 'qr': 'NOR-2026-QR'},
        {'id': 'med_cozaar_50', 'name': 'Cozaar 50mg Tablets', 'batch': 'B-COZ-2026', 'qr': 'COZ-2026-QR'},
        {'id': 'med_risek_20', 'name': 'Risek 20mg Capsules', 'batch': 'B-RSK-2026', 'qr': 'RSK-2026-QR'},
        {'id': 'med_nexum_40', 'name': 'Nexum 40mg Capsules', 'batch': 'B-NEX-2026', 'qr': 'NEX-2026-QR'},
        {'id': 'med_motilium_10', 'name': 'Motilium 10mg Tablets', 'batch': 'B-MOT-2026', 'qr': 'MOT-2026-QR'},
        {'id': 'med_zitem_10', 'name': 'Zyrtec 10mg Tablets', 'batch': 'B-ZYR-2026', 'qr': 'ZYR-2026-QR'},
        {'id': 'med_ventolin_4', 'name': 'Ventolin 4mg Tablets', 'batch': 'B-VEN-2026', 'qr': 'VEN-2026-QR'},
        {'id': 'med_lipitor_20', 'name': 'Lipitor 20mg Tablets', 'batch': 'B-LIP-2026', 'qr': 'LIP-2026-QR'},
        {'id': 'med_flagyl_400', 'name': 'Flagyl 400mg Tablets', 'batch': 'B-FLG-2026', 'qr': 'FLG-2026-QR'},
        {'id': 'med_calpol_500', 'name': 'Calpol 500mg Tablets', 'batch': 'B-CAL-2026', 'qr': 'CAL-2026-QR'},
        {'id': 'med_voltral_50', 'name': 'Voltral 50mg Tablets', 'batch': 'B-VOL-2026', 'qr': 'VOL-2026-QR'},
        {'id': 'med_curam_625', 'name': 'Curam 625mg Tablets', 'batch': 'B-CUR-2026', 'qr': 'CUR-2026-QR'},
      ];

      for (final entry in sampleCatalog) {
        final med = createTestMed(
          id: entry['id']!,
          name: entry['name']!,
          brand: entry['name']!.split(' ').first,
          generic: 'Standard Formulation',
          strength: 'Standard Strength',
        );

        final batch = BatchModel(
          batchId: 'fs_live_${entry['batch']}',
          medicineId: entry['id']!,
          manufacturerId: 'comp_gs_pakistan',
          batchNumber: entry['batch']!,
          manufacturingDate: DateTime(2026, 1, 1),
          expiryDate: DateTime(2028, 1, 1),
          status: 'active',
          identifiers: [entry['batch']!, entry['qr']!],
          createdAt: DateTime.now(),
          updatedAt: DateTime.now(),
        );

        final scanData = ScanData();
        scanData.extractedBrand = entry['name']!.split(' ').first;
        scanData.extractedName = entry['name']!;
        scanData.extractedBarcode = entry['qr']!;
        scanData.extractedBatch = entry['batch']!;
        scanData.extractedExpiry = '01/2028';
        scanData.fieldConfidences['batch'] = FieldConfidence.high;
        scanData.fieldConfidences['expiry'] = FieldConfidence.high;
        scanData.fieldConfirmedByUser['batch'] = true;
        scanData.fieldConfirmedByUser['expiry'] = true;

        final result = engine.verify(
          scanData: scanData,
          matchedMedicines: [med],
          matchedBatches: [batch],
          previousScanCount: 1,
        );

        expect(
          result.state,
          VerificationState.manufacturerSupported,
          reason: 'Failed for ${entry['name']}',
        );
        expect(result.verificationStatus, 'Reference matched');
        expect(result.isTrustedSource, isTrue);
      }
    });
  });
}
