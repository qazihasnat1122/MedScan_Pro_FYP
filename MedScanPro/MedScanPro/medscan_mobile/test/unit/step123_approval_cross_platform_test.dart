import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/models/medicine_model.dart';
import 'package:medscan_mobile/providers/scan_providers.dart';
import 'package:medscan_mobile/repositories/medicine_lookup_repository.dart';
import 'package:medscan_mobile/services/verification_engine.dart';

void main() {
  group('MedScan Pro Step 123: Cross-Platform Company -> Admin -> Mobile Approval Tests', () {
    // 1. Raw Firestore JSON payload exactly as written by web `reviewMedicineSubmission`
    final Map<String, dynamic> firestoreApprovedMedicineData = {
      'id': 'sub_step123_approved_med',
      'brandName': 'FYP Step123 Test Medicine',
      'medicineName': 'FYP Step123 Test Medicine 500mg Tablets',
      'genericName': 'Paracetamol',
      'strength': '500mg',
      'dosageForm': 'Tablet',
      'registrationInfo': 'REG-123456',
      'referencePrice': 3.20,
      'packSize': '100s',
      'indications': 'Pain and fever relief in adults and children.',
      'storageCondition': 'Store below 30°C in a dry place.',
      'precautions': 'Do not exceed 4000mg in 24 hours.',
      'description': 'Step 123 synthetic bioequivalent paracetamol formulation.',
      'manufacturerId': 'comp_step123_pharma',
      'companyName': 'Step123 BioPharma Labs',
      'status': 'approved',
      'createdAt': '2026-11-16T10:00:00.000Z',
      'updatedAt': '2026-11-16T10:05:00.000Z',
    };

    final Map<String, dynamic> firestorePendingMedicineData = {
      'id': 'sub_step123_pending_med',
      'brandName': 'FYP Step123 Pending Medicine',
      'medicineName': 'FYP Step123 Pending Medicine 500mg Tablets',
      'genericName': 'Paracetamol',
      'strength': '500mg',
      'dosageForm': 'Tablet',
      'registrationInfo': 'REG-PEND-001',
      'referencePrice': 3.20,
      'packSize': '100s',
      'indications': 'Pain relief',
      'storageCondition': 'Store below 30°C',
      'precautions': 'Do not exceed stated dose',
      'description': 'Pending submission',
      'manufacturerId': 'comp_step123_pharma',
      'companyName': 'Step123 BioPharma Labs',
      'status': 'pending',
      'createdAt': '2026-11-16T10:00:00.000Z',
      'updatedAt': '2026-11-16T10:00:00.000Z',
    };

    test('1. MedicineModel accurately parses Firestore document schema produced by Admin approval', () {
      final model = MedicineModel.fromMap(firestoreApprovedMedicineData, 'sub_step123_approved_med');

      expect(model.medicineId, 'sub_step123_approved_med');
      expect(model.brandName, 'FYP Step123 Test Medicine');
      expect(model.medicineName, 'FYP Step123 Test Medicine 500mg Tablets');
      expect(model.genericName, 'Paracetamol');
      expect(model.strength, '500mg');
      expect(model.dosageForm, 'Tablet');
      expect(model.registrationInfo, 'REG-123456');
      expect(model.referencePrice, 3.20);
      expect(model.manufacturerId, 'comp_step123_pharma');
      expect(model.companyName, 'Step123 BioPharma Labs');
      expect(model.status, 'approved');
      expect(model.packSize, '100s');
      expect(model.indications, contains('Pain and fever relief'));
      expect(model.storageCondition, contains('30°C'));
      expect(model.description, contains('Step 123 synthetic'));
    });

    test('2. MedicineLookupRepository strictly excludes pending submissions from catalog search', () async {
      final pendingModel = MedicineModel.fromMap(firestorePendingMedicineData, 'sub_step123_pending_med');

      // Repository initialized with pending submission
      final repository = MedicineLookupRepository(null, [pendingModel]);

      // Search for the pending brand name
      final candidates = await repository.rankMedicineCandidates('FYP Step123 Pending');

      // Pending medicines must NOT appear in search results
      expect(candidates.any((c) => c.medicine.medicineId == 'sub_step123_pending_med'), isFalse);
    });

    test('3. Approved medicine becomes immediately searchable in mobile catalog with exact brand match and correct price', () async {
      final approvedModel = MedicineModel.fromMap(firestoreApprovedMedicineData, 'sub_step123_approved_med');

      final repository = MedicineLookupRepository(null, [approvedModel]);

      // Query by brand name
      final candidates = await repository.rankMedicineCandidates('FYP Step123 Test Medicine');

      expect(candidates.isNotEmpty, isTrue);
      final topMatch = candidates.first;
      expect(topMatch.medicine.medicineId, 'sub_step123_approved_med');
      expect(topMatch.medicine.brandName, 'FYP Step123 Test Medicine');
      expect(topMatch.medicine.companyName, 'Step123 BioPharma Labs');
      expect(topMatch.medicine.referencePrice, 3.20);
      expect(topMatch.score, greaterThanOrEqualTo(90.0));
      expect(topMatch.matchType, 'exact_brand');
    });

    test('4. Approved medicine appears in Same Salt Alternative Finder as bioequivalent match for Paracetamol 500mg', () async {
      final approvedModel = MedicineModel.fromMap(firestoreApprovedMedicineData, 'sub_step123_approved_med');

      // Calpol standard reference
      final calpol = MedicineModel(
        medicineId: 'med_calpol_500',
        manufacturerId: 'mfg_gsk',
        companyName: 'GlaxoSmithKline Pakistan',
        brandName: 'Calpol',
        medicineName: 'Calpol 500mg Tablets',
        genericName: 'Paracetamol',
        strength: '500mg',
        dosageForm: 'Tablet',
        registrationInfo: 'Reg # 001235',
        referencePrice: 3.20,
        description: 'Alternative paracetamol formulation.',
        status: 'approved',
        createdAt: DateTime(2025, 1, 1),
        updatedAt: DateTime(2025, 1, 1),
      );

      final repository = MedicineLookupRepository(null, [calpol, approvedModel]);

      // Search alternatives for Calpol
      final result = await repository.findSameSaltAlternatives('Calpol');

      expect(result.sourceMedicine?.brandName, 'Calpol');
      expect(result.activeSalt.toLowerCase(), 'paracetamol');

      // The new approved medicine should be discovered as an exact bioequivalent alternative
      final hasBioequivalentMatch = result.exactMatches.any(
        (c) => c.medicine.medicineId == 'sub_step123_approved_med' && c.isExactBioequivalent,
      );
      expect(hasBioequivalentMatch, isTrue, reason: 'Approved Step 123 medicine must be identified as bioequivalent to Calpol');
    });

    test('5. Verification Engine Security: Medicine catalog presence alone cannot verify genuine without registered batch', () {
      final approvedModel = MedicineModel.fromMap(firestoreApprovedMedicineData, 'sub_step123_approved_med');
      final engine = VerificationEngine();

      final scanData = ScanData();
      scanData.extractedBrand = 'FYP Step123 Test Medicine';
      scanData.extractedName = 'FYP Step123 Test Medicine 500mg Tablets';
      scanData.extractedGenericSalt = 'Paracetamol';
      scanData.extractedStrength = '500mg';
      scanData.extractedBarcode = 'STEP123-FAKE-QR';
      scanData.extractedBatch = 'B-UNKNOWN-999';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [approvedModel],
        matchedBatches: [], // No registered batch exists
        previousScanCount: 0,
      );

      // Must NOT verify as genuine (requires verified batch record)
      expect(result.state, isNot(VerificationState.manufacturerSupported));
      expect(result.verificationStatus, 'Unable to verify');
      expect(result.isTrustedSource, isFalse);
    });
  });
}
