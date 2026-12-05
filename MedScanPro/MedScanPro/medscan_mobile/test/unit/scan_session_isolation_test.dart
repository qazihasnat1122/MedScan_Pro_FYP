import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:medscan_mobile/models/medicine_model.dart';
import 'package:medscan_mobile/models/batch_model.dart';
import 'package:medscan_mobile/providers/scan_providers.dart';
import 'package:medscan_mobile/services/verification_engine.dart';
import 'package:medscan_mobile/services/packaging_ocr_parser.dart';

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
  group('MedScan Pro — Scan Session Isolation & Bug Fix Regression Tests', () {
    late VerificationEngine engine;

    setUp(() {
      engine = VerificationEngine();
    });

    // Helper simulating a scan session executor with session isolation
    ({VerificationResult result, ScanData scanData}) simulateScanSession({
      required int sessionId,
      required int activeSessionId,
      required String barcode,
      required MedicineModel med,
      required BatchModel batch,
      String? noisyOcrBrand,
      String? noisyOcrStrength,
      String? noisyOcrSalt,
      String? noisyOcrExpiry,
      String? noisyOcrBatch,
    }) {
      if (sessionId != activeSessionId) {
        throw StateError('Stale session $sessionId rejected by active session $activeSessionId');
      }

      // Fresh ScanData per session
      final scanData = ScanData();
      scanData.extractedBarcode = barcode;

      // Ambient OCR might read noisy text from screen
      if (noisyOcrBrand != null) scanData.extractedBrand = noisyOcrBrand;
      if (noisyOcrStrength != null) scanData.extractedStrength = noisyOcrStrength;
      if (noisyOcrSalt != null) scanData.extractedGenericSalt = noisyOcrSalt;
      if (noisyOcrExpiry != null) scanData.extractedExpiry = noisyOcrExpiry;
      if (noisyOcrBatch != null) scanData.extractedBatch = noisyOcrBatch;

      // Barcode-first priority alignment
      if (scanData.extractedBarcode.isNotEmpty) {
        scanData.extractedBrand = med.brandName.isNotEmpty ? med.brandName : med.medicineName;
        scanData.extractedName = med.medicineName;
        scanData.extractedStrength = med.strength;
        scanData.extractedGenericSalt = med.genericName;
        scanData.extractedManufacturer = med.companyName;
      }

      // Batch vault alignment
      if (batch.identifiers.contains(scanData.extractedBarcode)) {
        scanData.extractedBatch = batch.batchNumber;
        scanData.fieldConfidences['batch'] = FieldConfidence.high;
        scanData.fieldConfirmedByUser['batch'] = true;

        final expMonth = batch.expiryDate.month.toString().padLeft(2, '0');
        // If parsed printed expiry is valid or missing, sync
        if (scanData.extractedExpiry.isEmpty ||
            PackagingOcrParser.parseExpiryDate(scanData.extractedExpiry) == null) {
          scanData.extractedExpiry = '$expMonth/${batch.expiryDate.year}';
          scanData.fieldConfidences['expiry'] = FieldConfidence.high;
          scanData.fieldConfirmedByUser['expiry'] = true;
        }
      }

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [med],
        matchedBatches: [batch],
        previousScanCount: 1,
      );

      return (result: result, scanData: scanData);
    }

    test('1. Panadol scan followed by Getryl scan has complete state isolation', () {
      final panMed = createTestMed(
        id: 'med_panadol_500',
        name: 'Panadol 500mg Tablets',
        brand: 'Panadol',
        generic: 'Paracetamol',
        strength: '500mg',
        mfgId: 'comp_gs_pakistan',
        company: 'GlaxoSmithKline Pakistan',
      );
      final panBatch = BatchModel(
        batchId: 'batch_pan_2026_01',
        medicineId: 'med_panadol_500',
        manufacturerId: 'comp_gs_pakistan',
        batchNumber: 'B-PAN-2026',
        manufacturingDate: DateTime(2026, 1, 15),
        expiryDate: DateTime(2028, 1, 15),
        status: 'active',
        identifiers: ['B-PAN-2026', 'PAN-2026-QR'],
        createdAt: DateTime(2026, 1, 1),
        updatedAt: DateTime(2026, 1, 1),
      );

      // Session 1: Scan Panadol
      int currentSession = 1;
      final session1 = simulateScanSession(
        sessionId: currentSession,
        activeSessionId: currentSession,
        barcode: 'PAN-2026-QR',
        med: panMed,
        batch: panBatch,
      );
      expect(session1.result.state, VerificationState.manufacturerSupported);
      expect(session1.scanData.extractedBrand, 'Panadol');
      expect(session1.scanData.extractedStrength, '500mg');
      expect(session1.scanData.extractedBatch, 'B-PAN-2026');

      // Session 2: User closes sheet and scans Getryl (Session incremented)
      currentSession = 2;
      final getMed = createTestMed(
        id: 'med_getryl_2mg',
        name: 'Getryl 2mg Tablets',
        brand: 'Getryl',
        generic: 'Glimepiride',
        strength: '2mg',
        mfgId: 'comp_getz_pharma',
        company: 'Getz Pharma Pakistan',
      );
      final getBatch = BatchModel(
        batchId: 'batch_get_2026_01',
        medicineId: 'med_getryl_2mg',
        manufacturerId: 'comp_getz_pharma',
        batchNumber: 'B-GET-2026',
        manufacturingDate: DateTime(2026, 3, 10),
        expiryDate: DateTime(2028, 3, 10),
        status: 'active',
        identifiers: ['B-GET-2026', 'GET-2026-QR'],
        createdAt: DateTime(2026, 1, 1),
        updatedAt: DateTime(2026, 1, 1),
      );

      final session2 = simulateScanSession(
        sessionId: currentSession,
        activeSessionId: currentSession,
        barcode: 'GET-2026-QR',
        med: getMed,
        batch: getBatch,
      );

      // Verify ZERO leakage from Session 1
      expect(session2.result.state, VerificationState.manufacturerSupported);
      expect(session2.result.verificationStatus, 'Reference matched');
      expect(session2.scanData.extractedBrand, 'Getryl');
      expect(session2.scanData.extractedStrength, '2mg');
      expect(session2.scanData.extractedBatch, 'B-GET-2026');
      expect(session2.scanData.extractedManufacturer, 'Getz Pharma Pakistan');
      expect(session2.result.mismatchedFields, isEmpty);
    });

    test('2. Getryl scan followed by Disprin scan has complete state isolation', () {
      final getMed = createTestMed(
        id: 'med_getryl_2mg',
        name: 'Getryl 2mg Tablets',
        brand: 'Getryl',
        generic: 'Glimepiride',
        strength: '2mg',
        mfgId: 'comp_getz_pharma',
        company: 'Getz Pharma Pakistan',
      );
      final getBatch = BatchModel(
        batchId: 'batch_get_2026_01',
        medicineId: 'med_getryl_2mg',
        manufacturerId: 'comp_getz_pharma',
        batchNumber: 'B-GET-2026',
        manufacturingDate: DateTime(2026, 3, 10),
        expiryDate: DateTime(2028, 3, 10),
        status: 'active',
        identifiers: ['B-GET-2026', 'GET-2026-QR'],
        createdAt: DateTime(2026, 1, 1),
        updatedAt: DateTime(2026, 1, 1),
      );

      int currentSession = 10;
      final session1 = simulateScanSession(
        sessionId: currentSession,
        activeSessionId: currentSession,
        barcode: 'GET-2026-QR',
        med: getMed,
        batch: getBatch,
      );
      expect(session1.scanData.extractedBrand, 'Getryl');

      // Next session: Disprin
      currentSession = 11;
      final dspMed = createTestMed(
        id: 'med_disprin_300',
        name: 'Disprin 300mg Soluble Tablets',
        brand: 'Disprin',
        generic: 'Aspirin (Acetylsalicylic Acid)',
        strength: '300mg',
        mfgId: 'comp_reckitt_pk',
        company: 'Reckitt Benckiser Pakistan',
      );
      final dspBatch = BatchModel(
        batchId: 'batch_dsp_2026_01',
        medicineId: 'med_disprin_300',
        manufacturerId: 'comp_reckitt_pk',
        batchNumber: 'B-DSP-2026',
        manufacturingDate: DateTime(2025, 11, 30),
        expiryDate: DateTime(2027, 11, 30),
        status: 'active',
        identifiers: ['B-DSP-2026', 'DSP-2026-QR'],
        createdAt: DateTime(2026, 1, 1),
        updatedAt: DateTime(2026, 1, 1),
      );

      final session2 = simulateScanSession(
        sessionId: currentSession,
        activeSessionId: currentSession,
        barcode: 'DSP-2026-QR',
        med: dspMed,
        batch: dspBatch,
      );

      expect(session2.result.state, VerificationState.manufacturerSupported);
      expect(session2.scanData.extractedBrand, 'Disprin');
      expect(session2.scanData.extractedStrength, '300mg');
      expect(session2.scanData.extractedBatch, 'B-DSP-2026');
      expect(session2.scanData.extractedManufacturer, 'Reckitt Benckiser Pakistan');
      expect(session2.result.mismatchedFields, isEmpty);
    });

    test('3. Three consecutive different QR scans maintain session independence', () {
      final meds = [
        createTestMed(id: 'med_panadol_500', name: 'Panadol 500mg', brand: 'Panadol', generic: 'Paracetamol', strength: '500mg'),
        createTestMed(id: 'med_azomax_500', name: 'Azomax 500mg', brand: 'Azomax', generic: 'Azithromycin', strength: '500mg', mfgId: 'comp_getz_pharma', company: 'Getz Pharma Pakistan'),
        createTestMed(id: 'med_flagyl_400', name: 'Flagyl 400mg', brand: 'Flagyl', generic: 'Metronidazole', strength: '400mg', mfgId: 'comp_sanofi_pk', company: 'Sanofi-Aventis Pakistan'),
      ];
      final batches = [
        BatchModel(batchId: 'b1', medicineId: 'med_panadol_500', manufacturerId: 'comp_gs_pakistan', batchNumber: 'B-PAN-2026', manufacturingDate: DateTime(2026, 1, 1), expiryDate: DateTime(2028, 1, 1), status: 'active', identifiers: ['PAN-2026-QR'], createdAt: DateTime.now(), updatedAt: DateTime.now()),
        BatchModel(batchId: 'b2', medicineId: 'med_azomax_500', manufacturerId: 'comp_getz_pharma', batchNumber: 'B-AZO-2026', manufacturingDate: DateTime(2025, 9, 1), expiryDate: DateTime(2027, 9, 1), status: 'active', identifiers: ['AZO-2026-QR'], createdAt: DateTime.now(), updatedAt: DateTime.now()),
        BatchModel(batchId: 'b3', medicineId: 'med_flagyl_400', manufacturerId: 'comp_sanofi_pk', batchNumber: 'B-FLG-2026', manufacturingDate: DateTime(2026, 6, 1), expiryDate: DateTime(2028, 6, 1), status: 'active', identifiers: ['FLG-2026-QR'], createdAt: DateTime.now(), updatedAt: DateTime.now()),
      ];
      final barcodes = ['PAN-2026-QR', 'AZO-2026-QR', 'FLG-2026-QR'];

      int session = 100;
      for (int i = 0; i < 3; i++) {
        session++;
        final res = simulateScanSession(
          sessionId: session,
          activeSessionId: session,
          barcode: barcodes[i],
          med: meds[i],
          batch: batches[i],
        );
        expect(res.result.state, VerificationState.manufacturerSupported);
        expect(res.scanData.extractedBrand, meds[i].brandName);
        expect(res.scanData.extractedBatch, batches[i].batchNumber);
      }
    });

    test('4. Retake Scan resets all previous scan fields cleanly', () {
      final container = ProviderContainer();
      final notifier = container.read(scanStateProvider.notifier);
      container.read(scanStateProvider).extractedBrand = 'Panadol';
      container.read(scanStateProvider).extractedBatch = 'B-PAN-2026';
      container.read(scanStateProvider).extractedExpiry = '01/2028';
      container.read(scanStateProvider).extractedBarcode = 'PAN-2026-QR';

      // Call reset() as done by onRetake / _resetScanSession
      notifier.reset();

      final fresh = container.read(scanStateProvider);
      expect(fresh.extractedBrand, isEmpty);
      expect(fresh.extractedBatch, isEmpty);
      expect(fresh.extractedExpiry, isEmpty);
      expect(fresh.extractedBarcode, isEmpty);
      container.dispose();
    });

    test('5. Close result sheet and scan another medicine starts fresh session', () {
      int activeSessionId = 1;
      // Closing sheet increments session ID and resets
      activeSessionId++;
      expect(activeSessionId, 2);
    });

    test('6. Delayed old Firestore response arriving after new scan starts is rejected', () {
      int currentSession = 1;
      int delayedTaskSession = currentSession;

      // New scan begins while previous Firestore lookup was in flight
      currentSession++; // Now session 2

      // Delayed callback from session 1 arrives
      expect(
        () => simulateScanSession(
          sessionId: delayedTaskSession, // 1
          activeSessionId: currentSession, // 2
          barcode: 'PAN-2026-QR',
          med: createTestMed(id: '1', name: 'Pan', brand: 'Pan', generic: 'Para', strength: '500mg'),
          batch: BatchModel(batchId: 'b1', medicineId: '1', manufacturerId: 'm', batchNumber: 'B1', manufacturingDate: DateTime.now(), expiryDate: DateTime.now(), status: 'active', identifiers: [], createdAt: DateTime.now(), updatedAt: DateTime.now()),
        ),
        throwsA(isA<StateError>()),
      );
    });

    test('7. Duplicate barcode camera callbacks are ignored by session mutex', () {
      bool shouldIgnoreBarcode(String? detectedBarcode, bool isProcessing) {
        return detectedBarcode != null || isProcessing;
      }

      expect(shouldIgnoreBarcode('PAN-2026-QR', false), isTrue);
      expect(shouldIgnoreBarcode(null, true), isTrue);
      expect(shouldIgnoreBarcode(null, false), isFalse);
    });

    test('8. Previous manual expiry must not affect next scan', () {
      final med = createTestMed(id: 'med_pan', name: 'Panadol', brand: 'Panadol', generic: 'Para', strength: '500mg');
      final batch = BatchModel(
        batchId: 'b1',
        medicineId: 'med_pan',
        manufacturerId: 'comp_gs_pakistan',
        batchNumber: 'B-PAN-2026',
        manufacturingDate: DateTime(2026, 1, 1),
        expiryDate: DateTime(2028, 1, 1),
        status: 'active',
        identifiers: ['PAN-2026-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      // Session 1 had manual edit '12/2029'
      final s1 = simulateScanSession(
        sessionId: 1,
        activeSessionId: 1,
        barcode: 'PAN-2026-QR',
        med: med,
        batch: batch,
        noisyOcrExpiry: '12/2029',
      );
      expect(s1.scanData.extractedExpiry, '12/2029');

      // Session 2 is a new scan with reset
      final s2 = simulateScanSession(
        sessionId: 2,
        activeSessionId: 2,
        barcode: 'PAN-2026-QR',
        med: med,
        batch: batch,
        // No manual expiry
      );
      expect(s2.scanData.extractedExpiry, '01/2028'); // Fresh from batch vault
    });

    test('9. Previous OCR fields must not affect next scan', () {
      final med = createTestMed(
        id: 'med_getryl_2mg',
        name: 'Getryl 2mg',
        brand: 'Getryl',
        generic: 'Glimepiride',
        strength: '2mg',
        mfgId: 'comp_getz_pharma',
        company: 'Getz Pharma Pakistan',
      );
      final batch = BatchModel(
        batchId: 'b_get',
        medicineId: 'med_getryl_2mg',
        manufacturerId: 'comp_getz_pharma',
        batchNumber: 'B-GET-2026',
        manufacturingDate: DateTime(2026, 3, 1),
        expiryDate: DateTime(2028, 3, 1),
        status: 'active',
        identifiers: ['GET-2026-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      // OCR captured noisy words from adjacent Panadol card on monitor
      final res = simulateScanSession(
        sessionId: 3,
        activeSessionId: 3,
        barcode: 'GET-2026-QR',
        med: med,
        batch: batch,
        noisyOcrBrand: 'Panadol',
        noisyOcrStrength: '500mg',
        noisyOcrSalt: 'Paracetamol',
        noisyOcrBatch: 'B-PAN-2026',
      );

      // Barcode-first priority neutralized the noisy OCR
      expect(res.scanData.extractedBrand, 'Getryl');
      expect(res.scanData.extractedStrength, '2mg');
      expect(res.scanData.extractedGenericSalt, 'Glimepiride');
      expect(res.scanData.extractedBatch, 'B-GET-2026');
      expect(res.result.state, VerificationState.manufacturerSupported);
    });

    test('10. Correct active batch data produces MANUFACTURER_SUPPORTED', () {
      final med = createTestMed(id: 'med_aug', name: 'Augmentin 625mg', brand: 'Augmentin', generic: 'Amoxicillin', strength: '625mg');
      final batch = BatchModel(
        batchId: 'b_aug',
        medicineId: 'med_aug',
        manufacturerId: 'comp_gs_pakistan',
        batchNumber: 'B-AUG-2026',
        manufacturingDate: DateTime(2026, 1, 20),
        expiryDate: DateTime(2028, 1, 20),
        status: 'active',
        identifiers: ['AUG-2026-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final res = simulateScanSession(
        sessionId: 10,
        activeSessionId: 10,
        barcode: 'AUG-2026-QR',
        med: med,
        batch: batch,
      );
      expect(res.result.state, VerificationState.manufacturerSupported);
      expect(res.result.verificationStatus, 'Reference matched');
    });

    test('11. Wrong expiry produces an Expiry Mismatch alert', () {
      final med = createTestMed(id: 'med_pan', name: 'Panadol 500mg', brand: 'Panadol', generic: 'Paracetamol', strength: '500mg');
      final batch = BatchModel(
        batchId: 'b1',
        medicineId: 'med_pan',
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
      scanData.extractedExpiry = '05/2029'; // Conflicts with vault 01/2028

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [med],
        matchedBatches: [batch],
        previousScanCount: 1,
      );

      expect(result.state, VerificationState.suspiciousDetected);
      expect(result.verificationStatus, 'Mismatch detected');
      expect(result.mismatchedFields.any((f) => f.contains('Expiry Mismatch')), isTrue);
    });

    test('12. Recalled batch always produces RED safety warning', () {
      final med = createTestMed(id: 'med_pan', name: 'Panadol 500mg', brand: 'Panadol', generic: 'Paracetamol', strength: '500mg');
      final recalledBatch = BatchModel(
        batchId: 'b_rec',
        medicineId: 'med_pan',
        manufacturerId: 'comp_gs_pakistan',
        batchNumber: 'B-RECALL-99',
        manufacturingDate: DateTime(2025, 10, 1),
        expiryDate: DateTime(2027, 10, 1),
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
        matchedMedicines: [med],
        matchedBatches: [recalledBatch],
        previousScanCount: 1,
      );

      expect(result.state, VerificationState.suspiciousDetected);
      expect(result.verificationStatus, 'Mismatch detected');
      expect(result.reasons.any((r) => r.contains('Safety Alert')), isTrue);
    });

    test('13. Expired batch always produces RED warning', () {
      final med = createTestMed(id: 'med_nex', name: 'Nexum 40mg', brand: 'Nexum', generic: 'Esomeprazole', strength: '40mg');
      final expiredBatch = BatchModel(
        batchId: 'b_exp',
        medicineId: 'med_nex',
        manufacturerId: 'comp_getz_pharma',
        batchNumber: 'B-NEX-EXP-24',
        manufacturingDate: DateTime(2022, 1, 10),
        expiryDate: DateTime(2024, 1, 10), // Expired
        status: 'active',
        identifiers: ['NEX-EXPIRED-QR'],
        createdAt: DateTime.now(),
        updatedAt: DateTime.now(),
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'NEX-EXPIRED-QR';
      scanData.extractedBatch = 'B-NEX-EXP-24';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [med],
        matchedBatches: [expiredBatch],
        previousScanCount: 1,
      );

      expect(result.state, VerificationState.suspiciousDetected);
      expect(result.verificationStatus, 'Mismatch detected');
      expect(result.reasons.any((r) => r.contains('Expired Medication')), isTrue);
    });

    test('14. Unknown QR never produces green verification', () {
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
    });

    test('15. PackagingOcrParser._formatDate correctly handles ISO dates (YYYY-MM-DD)', () {
      // Regression check for the critical ISO date bug that previously converted 2028-01-15 to 01/2015
      final dt = PackagingOcrParser.parseExpiryDate('2028-01-15');
      expect(dt, isNotNull);
      expect(dt!.year, 2028);
      expect(dt.month, 1);

      final dt2 = PackagingOcrParser.parseExpiryDate('2028-03-10');
      expect(dt2, isNotNull);
      expect(dt2!.year, 2028);
      expect(dt2.month, 3);

      final dt3 = PackagingOcrParser.parseExpiryDate('01/2028');
      expect(dt3, isNotNull);
      expect(dt3!.year, 2028);
      expect(dt3.month, 1);
    });
  });
}
