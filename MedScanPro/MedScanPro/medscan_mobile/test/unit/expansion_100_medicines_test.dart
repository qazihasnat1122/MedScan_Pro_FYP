import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/models/medicine_model.dart';
import 'package:medscan_mobile/models/batch_model.dart';
import 'package:medscan_mobile/providers/scan_providers.dart';
import 'package:medscan_mobile/repositories/medicine_lookup_repository.dart';
import 'package:medscan_mobile/services/verification_engine.dart';

void main() {
  group('MedScan Pro — 100-Medicine Database Expansion & Same Salt Quality Tests', () {
    late MedicineModel panadolApproved;
    late MedicineModel calpolApproved;
    late MedicineModel febrolReference;
    late MedicineModel disprolReference;
    late MedicineModel panadolExtraCombo;
    late MedicineModel ponstanMefenamic;
    late MedicineModel augmentinApproved;
    late MedicineModel curamApproved;
    late MedicineModel klavoxReference;
    late MedicineModel risekApproved;
    late MedicineModel risek40Reference;
    late MedicineModel omez20Reference;

    setUp(() {
      panadolApproved = MedicineModel(
        medicineId: 'med_panadol_500',
        manufacturerId: 'mfg_gsk',
        companyName: 'GlaxoSmithKline (GSK) Pakistan',
        brandName: 'Panadol',
        medicineName: 'Panadol 500mg Tablets',
        genericName: 'Paracetamol',
        strength: '500mg',
        dosageForm: 'Tablet',
        registrationInfo: 'Reg # 001234',
        referencePrice: 35.0,
        description: 'Approved registry analgesic',
        status: 'approved',
        catalogType: 'verified_registry',
        isVerifiedRegistry: true,
        createdAt: DateTime(2025, 1, 1),
        updatedAt: DateTime(2025, 1, 1),
      );

      calpolApproved = MedicineModel(
        medicineId: 'med_calpol_500',
        manufacturerId: 'mfg_gsk',
        companyName: 'GlaxoSmithKline (GSK) Pakistan',
        brandName: 'Calpol',
        medicineName: 'Calpol 500mg Tablets',
        genericName: 'Paracetamol',
        strength: '500mg',
        dosageForm: 'Tablet',
        registrationInfo: 'Reg # 002345',
        referencePrice: 36.0,
        description: 'Approved registry paracetamol',
        status: 'approved',
        catalogType: 'verified_registry',
        isVerifiedRegistry: true,
        createdAt: DateTime(2025, 1, 1),
        updatedAt: DateTime(2025, 1, 1),
      );

      febrolReference = MedicineModel(
        medicineId: 'med_febrol_500',
        manufacturerId: 'mfg_pacific',
        companyName: 'Pacific Pharmaceuticals Ltd.',
        brandName: 'Febrol',
        medicineName: 'Febrol 500mg Tablets',
        genericName: 'Paracetamol',
        strength: '500mg',
        dosageForm: 'Tablet',
        registrationInfo: 'Reg # 014220',
        referencePrice: 32.0,
        description: 'Reference catalog paracetamol',
        status: 'approved',
        catalogType: 'reference_catalog',
        isVerifiedRegistry: false,
        createdAt: DateTime(2026, 11, 16),
        updatedAt: DateTime(2026, 11, 16),
      );

      disprolReference = MedicineModel(
        medicineId: 'med_disprol_500',
        manufacturerId: 'mfg_reckitt',
        companyName: 'Reckitt Benckiser Pakistan',
        brandName: 'Disprol',
        medicineName: 'Disprol 500mg Tablets',
        genericName: 'Paracetamol',
        strength: '500mg',
        dosageForm: 'Tablet',
        registrationInfo: 'Reg # 003881',
        referencePrice: 34.0,
        description: 'Reference formulary benchmark',
        status: 'approved',
        catalogType: 'reference_catalog',
        isVerifiedRegistry: false,
        createdAt: DateTime(2026, 11, 16),
        updatedAt: DateTime(2026, 11, 16),
      );

      panadolExtraCombo = MedicineModel(
        medicineId: 'med_panadol_extra',
        manufacturerId: 'mfg_gsk',
        companyName: 'GlaxoSmithKline (GSK) Pakistan',
        brandName: 'Panadol Extra',
        medicineName: 'Panadol Extra 500mg/65mg Tablets',
        genericName: 'Paracetamol + Caffeine',
        strength: '500mg/65mg',
        dosageForm: 'Tablet',
        registrationInfo: 'Reg # 021945',
        referencePrice: 48.0,
        description: 'Combination formulation',
        status: 'approved',
        catalogType: 'reference_catalog',
        isVerifiedRegistry: false,
        createdAt: DateTime(2026, 11, 16),
        updatedAt: DateTime(2026, 11, 16),
      );

      ponstanMefenamic = MedicineModel(
        medicineId: 'med_ponstan_500',
        manufacturerId: 'mfg_pfizer',
        companyName: 'Pfizer Pakistan Ltd.',
        brandName: 'Ponstan',
        medicineName: 'Ponstan 500mg Tablets',
        genericName: 'Mefenamic Acid',
        strength: '500mg',
        dosageForm: 'Tablet',
        registrationInfo: 'Reg # 001420',
        referencePrice: 42.0,
        description: 'Fenamate NSAID analgesic',
        status: 'approved',
        catalogType: 'reference_catalog',
        isVerifiedRegistry: false,
        createdAt: DateTime(2026, 11, 16),
        updatedAt: DateTime(2026, 11, 16),
      );

      augmentinApproved = MedicineModel(
        medicineId: 'med_augmentin_625',
        manufacturerId: 'mfg_gsk',
        companyName: 'GlaxoSmithKline (GSK) Pakistan',
        brandName: 'Augmentin',
        medicineName: 'Augmentin 625mg Tablets',
        genericName: 'Amoxicillin + Clavulanic Acid',
        strength: '625mg',
        dosageForm: 'Tablet',
        registrationInfo: 'Reg # 008991',
        referencePrice: 160.0,
        description: 'Approved co-amoxiclav',
        status: 'approved',
        catalogType: 'verified_registry',
        isVerifiedRegistry: true,
        createdAt: DateTime(2025, 1, 1),
        updatedAt: DateTime(2025, 1, 1),
      );

      curamApproved = MedicineModel(
        medicineId: 'med_curam_625',
        manufacturerId: 'mfg_novartis',
        companyName: 'Sandoz Novartis Pakistan',
        brandName: 'Curam',
        medicineName: 'Curam 625mg Tablets',
        genericName: 'Amoxicillin + Clavulanic Acid',
        strength: '625mg',
        dosageForm: 'Film-Coated Tablet',
        registrationInfo: 'Reg # 013440',
        referencePrice: 155.0,
        description: 'Approved co-amoxiclav equivalent',
        status: 'approved',
        catalogType: 'verified_registry',
        isVerifiedRegistry: true,
        createdAt: DateTime(2025, 1, 1),
        updatedAt: DateTime(2025, 1, 1),
      );

      klavoxReference = MedicineModel(
        medicineId: 'med_klavox_625',
        manufacturerId: 'mfg_bosch',
        companyName: 'Bosch Pharmaceuticals (Pvt) Ltd.',
        brandName: 'Klavox',
        medicineName: 'Klavox 625mg Tablets',
        genericName: 'Amoxicillin + Clavulanic Acid',
        strength: '625mg',
        dosageForm: 'Film-Coated Tablet',
        registrationInfo: 'Reg # 027140',
        referencePrice: 145.0,
        description: 'Reference co-amoxiclav alternative',
        status: 'approved',
        catalogType: 'reference_catalog',
        isVerifiedRegistry: false,
        createdAt: DateTime(2026, 11, 16),
        updatedAt: DateTime(2026, 11, 16),
      );

      risekApproved = MedicineModel(
        medicineId: 'med_risek_20',
        manufacturerId: 'mfg_getz',
        companyName: 'Getz Pharma (Pvt) Ltd.',
        brandName: 'Risek',
        medicineName: 'Risek 20mg Capsules',
        genericName: 'Omeprazole',
        strength: '20mg',
        dosageForm: 'Capsule',
        registrationInfo: 'Reg # 021480',
        referencePrice: 70.0,
        description: 'Approved omeprazole capsule',
        status: 'approved',
        catalogType: 'verified_registry',
        isVerifiedRegistry: true,
        createdAt: DateTime(2025, 1, 1),
        updatedAt: DateTime(2025, 1, 1),
      );

      risek40Reference = MedicineModel(
        medicineId: 'med_risek_40',
        manufacturerId: 'mfg_getz',
        companyName: 'Getz Pharma (Pvt) Ltd.',
        brandName: 'Risek',
        medicineName: 'Risek 40mg Capsules',
        genericName: 'Omeprazole',
        strength: '40mg',
        dosageForm: 'Capsule',
        registrationInfo: 'Reg # 021482',
        referencePrice: 140.0,
        description: 'Higher strength omeprazole formulation',
        status: 'approved',
        catalogType: 'reference_catalog',
        isVerifiedRegistry: false,
        createdAt: DateTime(2026, 11, 16),
        updatedAt: DateTime(2026, 11, 16),
      );

      omez20Reference = MedicineModel(
        medicineId: 'med_omez_20',
        manufacturerId: 'mfg_hilton',
        companyName: 'Hilton Pharma (Pvt) Ltd.',
        brandName: 'Omez',
        medicineName: 'Omez 20mg Capsules',
        genericName: 'Omeprazole',
        strength: '20mg',
        dosageForm: 'Capsule',
        registrationInfo: 'Reg # 018760',
        referencePrice: 75.0,
        description: 'Reference alternative omeprazole',
        status: 'approved',
        catalogType: 'reference_catalog',
        isVerifiedRegistry: false,
        createdAt: DateTime(2026, 11, 16),
        updatedAt: DateTime(2026, 11, 16),
      );
    });

    test('1. Unique Medicine IDs and collision-free catalog records', () {
      final sampleList = [
        panadolApproved,
        calpolApproved,
        febrolReference,
        disprolReference,
        panadolExtraCombo,
        ponstanMefenamic,
        augmentinApproved,
        curamApproved,
        klavoxReference,
        risekApproved,
        risek40Reference,
        omez20Reference,
      ];
      final ids = sampleList.map((m) => m.medicineId).toSet();
      expect(ids.length, equals(sampleList.length));
    });

    test('2. Correct Active Ingredient matching discovers multi-brand alternatives', () async {
      final repo = MedicineLookupRepository(null, [
        panadolApproved,
        calpolApproved,
        febrolReference,
        disprolReference,
      ]);

      final result = await repo.findSameSaltAlternatives('Panadol');
      expect(result.sourceMedicine, isNotNull);
      expect(result.sourceMedicine!.medicineId, equals('med_panadol_500'));

      // Panadol should not be in its own alternatives
      final altIds = result.exactMatches.map((c) => c.medicine.medicineId).toList();
      expect(altIds.contains('med_panadol_500'), isFalse);

      // Alternatives Calpol, Febrol, Disprol must be present
      expect(altIds.contains('med_calpol_500'), isTrue);
      expect(altIds.contains('med_febrol_500'), isTrue);
      expect(altIds.contains('med_disprol_500'), isTrue);
    });

    test('3. Combination ingredient matching handles multi-component formulations', () async {
      final repo = MedicineLookupRepository(null, [
        augmentinApproved,
        curamApproved,
        klavoxReference,
      ]);

      final result = await repo.findSameSaltAlternatives('Augmentin');
      expect(result.sourceMedicine, isNotNull);
      expect(result.exactMatches.any((c) => c.medicine.medicineId == 'med_curam_625'), isTrue);
      expect(result.exactMatches.any((c) => c.medicine.medicineId == 'med_klavox_625'), isTrue);
    });

    test('4. Strength and Dosage-Form distinctions separate exact vs alternative formulations', () async {
      final repo = MedicineLookupRepository(null, [
        risekApproved,    // 20mg Capsule
        risek40Reference,  // 40mg Capsule
        omez20Reference,   // 20mg Capsule
      ]);

      final result = await repo.findSameSaltAlternatives('Risek 20mg');
      expect(result.sourceMedicine, isNotNull);
      expect(result.sourceMedicine!.strength, equals('20mg'));

      // Omez 20mg Capsule is exact match (same strength and form)
      expect(result.exactMatches.any((c) => c.medicine.medicineId == 'med_omez_20'), isTrue);

      // Risek 40mg Capsule has different strength, so it is in otherFormulations
      expect(result.otherFormulations.any((c) => c.medicine.medicineId == 'med_risek_40'), isTrue);
    });

    test('5. Source badges correctly classify Verified Registry vs Reference Formulary', () async {
      final repo = MedicineLookupRepository(null, [
        panadolApproved,  // isVerifiedRegistry: true
        febrolReference,  // isVerifiedRegistry: false
      ]);

      final result = await repo.findSameSaltAlternatives('Panadol');
      final febrolCandidate = result.exactMatches.firstWhere((c) => c.medicine.medicineId == 'med_febrol_500');

      // Febrol must be Reference Formulary (not Verified Registry)
      expect(febrolCandidate.isVerifiedRegistry, isFalse);
      expect(febrolCandidate.evidenceSource.toLowerCase(), contains('reference formulary'));
    });

    test('6. No-results behavior returns empty candidates without crashing', () async {
      final repo = MedicineLookupRepository(null, [panadolApproved]);
      final result = await repo.findSameSaltAlternatives('NonExistentMedicationXYZ');

      expect(result.sourceMedicine, isNull);
      expect(result.exactMatches, isEmpty);
      expect(result.otherFormulations, isEmpty);
      expect(result.hasNetworkOrFirestoreError, isFalse);
    });

    test('7. VerificationEngine preserves strict security gate: Reference medicines have NO QR verification', () {
      final engine = VerificationEngine();

      // febrolReference has NO batch registered in the manufacturer vault
      final scanData = ScanData();
      scanData.extractedBrand = 'Febrol';
      scanData.extractedStrength = '500mg';
      scanData.extractedBatch = 'B-FEB-999'; // Unregistered batch

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [febrolReference],
        matchedBatches: [], // No batch registered!
        previousScanCount: 0,
      );

      // Cannot be verified as green without manufacturer batch
      expect(result.state, isNot(equals(VerificationState.manufacturerSupported)));
      expect(result.verificationStatus, equals('Unable to verify'));
    });

    test('8. Existing 21 QR-verifiable medicines verify GREEN with valid batch', () {
      final engine = VerificationEngine();

      final batch = BatchModel(
        batchId: 'batch_pan_2026',
        batchNumber: 'B-PAN-2026',
        medicineId: 'med_panadol_500',
        manufacturerId: 'mfg_gsk',
        manufacturingDate: DateTime(2024, 1, 1),
        expiryDate: DateTime(2027, 12, 31),
        status: 'active',
        identifiers: ['PAN-2026-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'PAN-2026-QR';
      scanData.extractedBatch = 'B-PAN-2026';
      scanData.extractedBrand = 'Panadol';
      scanData.extractedStrength = '500mg';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [panadolApproved],
        matchedBatches: [batch],
        previousScanCount: 0,
      );

      expect(result.state, equals(VerificationState.manufacturerSupported));
      expect(result.verificationStatus, equals('Reference matched'));
    });

    test('9. Recalled batch safety rule remains intact (RED product recalled)', () {
      final engine = VerificationEngine();

      final recalledBatch = BatchModel(
        batchId: 'batch_recall_99',
        batchNumber: 'B-RECALL-99',
        medicineId: 'med_panadol_500',
        manufacturerId: 'mfg_gsk',
        manufacturingDate: DateTime(2023, 1, 1),
        expiryDate: DateTime(2026, 12, 31),
        status: 'recalled',
        identifiers: ['RECALL-99-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'RECALL-99-QR';
      scanData.extractedBatch = 'B-RECALL-99';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [panadolApproved],
        matchedBatches: [recalledBatch],
        previousScanCount: 0,
      );

      expect(result.state, equals(VerificationState.suspiciousDetected));
      expect(result.mismatchedFields.any((m) => m.contains('RECALLED')), isTrue);
      expect(result.reasons.any((r) => r.contains('Safety Alert') || r.contains('Recalled')), isTrue);
    });

    test('10. Expired batch safety rule remains intact (RED expired medication)', () {
      final engine = VerificationEngine();

      final expiredBatch = BatchModel(
        batchId: 'batch_nex_exp_24',
        batchNumber: 'B-NEX-EXP-24',
        medicineId: 'med_nexum_40',
        manufacturerId: 'mfg_getz',
        manufacturingDate: DateTime(2022, 1, 1),
        expiryDate: DateTime(2024, 1, 1), // In the past
        status: 'expired',
        identifiers: ['NEX-EXPIRED-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'NEX-EXPIRED-QR';
      scanData.extractedBatch = 'B-NEX-EXP-24';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [risekApproved],
        matchedBatches: [expiredBatch],
        previousScanCount: 0,
      );

      expect(result.state, equals(VerificationState.suspiciousDetected));
      expect(result.mismatchedFields.any((m) => m.contains('EXPIRED')), isTrue);
    });
  });
}
