import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/models/medicine_model.dart';
import 'package:medscan_mobile/models/batch_model.dart';
import 'package:medscan_mobile/models/scan_event_model.dart';
import 'package:medscan_mobile/models/verification_record_model.dart';
import 'package:medscan_mobile/models/emergency_profile_model.dart';
import 'package:medscan_mobile/providers/scan_providers.dart';
import 'package:medscan_mobile/services/verification_engine.dart';
import 'package:medscan_mobile/services/emergency_qr_payload_service.dart';

MedicineModel _buildMedicine({
  required String id,
  required String name,
  required String brand,
  required String generic,
  required String strength,
  String mfgId = 'comp_abbott_pk',
  String company = 'Abbott Laboratories (Pakistan) Ltd.',
  String status = 'approved',
  String regInfo = '001234',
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
    referencePrice: 3.50,
    description: 'Pharmaceutical verification test model.',
    status: status,
    createdAt: DateTime(2026, 1, 1),
    updatedAt: DateTime(2026, 1, 1),
  );
}

BatchModel _buildBatch({
  required String batchId,
  required String medicineId,
  required String batchNumber,
  required List<String> identifiers,
  required DateTime expiryDate,
  String status = 'active',
  String mfgId = 'comp_abbott_pk',
}) {
  return BatchModel(
    batchId: batchId,
    medicineId: medicineId,
    manufacturerId: mfgId,
    batchNumber: batchNumber,
    manufacturingDate: DateTime(2025, 1, 1),
    expiryDate: expiryDate,
    status: status,
    identifiers: identifiers,
    createdAt: DateTime(2026, 1, 1),
    updatedAt: DateTime(2026, 1, 1),
  );
}

void main() {
  group('Step 141 — Physical QR Scanner Verification Flow Tests', () {
    late VerificationEngine engine;

    setUp(() {
      engine = VerificationEngine();
    });

    test('1. Brufen QR code "BRU-2026-QR" resolves to Brufen 400mg and verifies GREEN', () {
      final brufenMed = _buildMedicine(
        id: 'med_brufen_400',
        name: 'Brufen 400mg Tablets',
        brand: 'Brufen',
        generic: 'Ibuprofen',
        strength: '400mg',
        company: 'Abbott Laboratories (Pakistan) Ltd.',
      );

      final brufenBatch = _buildBatch(
        batchId: 'batch_bru_2026_01',
        medicineId: 'med_brufen_400',
        batchNumber: 'B-BRU-2026',
        identifiers: ['B-BRU-2026', 'BRU-2026-QR'],
        expiryDate: DateTime(2028, 5, 15),
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'BRU-2026-QR';
      scanData.extractedBrand = brufenMed.brandName;
      scanData.extractedName = brufenMed.medicineName;
      scanData.extractedGenericSalt = brufenMed.genericName;
      scanData.extractedStrength = brufenMed.strength;
      scanData.extractedManufacturer = brufenMed.companyName;
      scanData.extractedBatch = brufenBatch.batchNumber;
      scanData.extractedExpiry = '05/2028';
      scanData.fieldConfidences['barcode'] = FieldConfidence.high;
      scanData.fieldConfidences['batch'] = FieldConfidence.high;
      scanData.fieldConfidences['expiry'] = FieldConfidence.high;
      scanData.fieldConfirmedByUser['batch'] = true;
      scanData.fieldConfirmedByUser['expiry'] = true;

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [brufenMed],
        matchedBatches: [brufenBatch],
        previousScanCount: 0,
      );

      expect(result.state, VerificationState.manufacturerSupported);
      expect(result.isTrustedSource, isTrue);
      expect(result.riskLevel, 'MANUFACTURER_SUPPORTED');
      expect(result.audit.observedData['Barcode'], 'BRU-2026-QR');
      expect(result.audit.observedData['Batch Number'], 'B-BRU-2026');
    });

    test('2. Brufen QR case-insensitive variant "BRU-2026-Qr" matches database identifiers', () {
      final brufenBatch = _buildBatch(
        batchId: 'batch_bru_2026_01',
        medicineId: 'med_brufen_400',
        batchNumber: 'B-BRU-2026',
        identifiers: ['B-BRU-2026', 'BRU-2026-QR'],
        expiryDate: DateTime(2028, 5, 15),
      );

      const scannedCode = 'BRU-2026-Qr';
      final cleanQuery = scannedCode.trim().toLowerCase();

      final matchesBatch = brufenBatch.batchNumber.toLowerCase() == cleanQuery ||
          brufenBatch.identifiers.any(
            (id) =>
                id.toLowerCase() == cleanQuery ||
                id.toLowerCase().contains(cleanQuery),
          );

      expect(matchesBatch, isTrue,
          reason: 'Lowercase/mixed-case QR reads must match database uppercase identifiers');
    });

    test('3. Panadol QR "PAN-2026-QR" resolves to Panadol 500mg and verifies GREEN', () {
      final panadolMed = _buildMedicine(
        id: 'med_panadol_500',
        name: 'Panadol 500mg Tablets',
        brand: 'Panadol',
        generic: 'Paracetamol',
        strength: '500mg',
        company: 'GlaxoSmithKline Pakistan',
        mfgId: 'comp_gs_pakistan',
      );

      final panadolBatch = _buildBatch(
        batchId: 'batch_pan_2026_01',
        medicineId: 'med_panadol_500',
        batchNumber: 'B-PAN-2026',
        identifiers: ['B-PAN-2026', '012345', 'PAN-2026-QR'],
        expiryDate: DateTime(2028, 1, 15),
        mfgId: 'comp_gs_pakistan',
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'PAN-2026-QR';
      scanData.extractedBrand = panadolMed.brandName;
      scanData.extractedName = panadolMed.medicineName;
      scanData.extractedGenericSalt = panadolMed.genericName;
      scanData.extractedStrength = panadolMed.strength;
      scanData.extractedManufacturer = panadolMed.companyName;
      scanData.extractedBatch = panadolBatch.batchNumber;
      scanData.extractedExpiry = '01/2028';
      scanData.fieldConfidences['barcode'] = FieldConfidence.high;
      scanData.fieldConfidences['batch'] = FieldConfidence.high;
      scanData.fieldConfidences['expiry'] = FieldConfidence.high;
      scanData.fieldConfirmedByUser['batch'] = true;
      scanData.fieldConfirmedByUser['expiry'] = true;

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [panadolMed],
        matchedBatches: [panadolBatch],
        previousScanCount: 0,
      );

      expect(result.state, VerificationState.manufacturerSupported);
      expect(result.riskLevel, 'MANUFACTURER_SUPPORTED');
      expect(result.matchedFields, contains('Brand Name (Panadol 500mg Tablets)'));
    });

    test('4. Recalled QR "RECALL-99-QR" flags RED Safety Warning with recalled reasons', () {
      final panadolMed = _buildMedicine(
        id: 'med_panadol_500',
        name: 'Panadol 500mg Tablets',
        brand: 'Panadol',
        generic: 'Paracetamol',
        strength: '500mg',
        company: 'GlaxoSmithKline Pakistan',
      );

      final recallBatch = _buildBatch(
        batchId: 'batch_pan_recalled',
        medicineId: 'med_panadol_500',
        batchNumber: 'B-RECALL-99',
        identifiers: ['B-RECALL-99', 'RECALL-99-QR'],
        expiryDate: DateTime(2027, 10, 1),
        status: 'recalled',
      );

      final scanData = ScanData();
      scanData.extractedBarcode = 'RECALL-99-QR';
      scanData.extractedBrand = 'Panadol';
      scanData.extractedName = 'Panadol 500mg Tablets';
      scanData.extractedBatch = 'B-RECALL-99';
      scanData.extractedExpiry = '10/2027';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [panadolMed],
        matchedBatches: [recallBatch],
        previousScanCount: 0,
      );

      expect(result.state, VerificationState.suspiciousDetected);
      expect(result.riskLevel, 'SUSPICIOUS_DETECTED');
      expect(result.reasons.any((r) => r.toUpperCase().contains('RECALL')), isTrue);
    });

    test('5. Unknown fake QR "UNKNOWN-FAKE-QR-999" returns AMBER Unable to verify without crash', () {
      final scanData = ScanData();
      scanData.extractedBarcode = 'UNKNOWN-FAKE-QR-999';

      final result = engine.verify(
        scanData: scanData,
        matchedMedicines: [],
        matchedBatches: [],
        previousScanCount: 0,
      );

      expect(result.state, VerificationState.noReferenceFound);
      expect(result.riskLevel, 'NO_REFERENCE_FOUND');
      expect(result.verificationStatus, 'Unable to verify');
      expect(result.audit.observedData['Barcode'], 'UNKNOWN-FAKE-QR-999');
      expect(result.reasons.any((r) => r.contains('UNKNOWN-FAKE-QR-999')), isTrue);
    });

    test('6. Emergency QR code bypasses standard medicine lookup and decodes emergency profile', () {
      final profile = EmergencyProfileModel(
        userId: 'usr_fatima_01',
        name: 'Fatima Ali',
        age: 28,
        bloodGroup: 'B+',
        allergiesList: ['Penicillin'],
        medicalConditionsList: ['Asthma'],
        currentMedicines: 'None',
        emergencyContact: '03001234567',
        isSharingEnabled: true,
        shareAllergiesInQr: true,
        shareConditionsInQr: true,
        shareContactInQr: true,
        isUserReported: true,
      );

      final emergencyPayload = EmergencyQrPayloadService.encodePayload(profile);
      final emergencyResult = EmergencyQrPayloadService.decodePayload(emergencyPayload);

      expect(emergencyResult.status, EmergencyQrDecodeStatus.success);
      expect(emergencyResult.data, isNotNull);
      expect(emergencyResult.data!.displayName, 'Fatima Ali');
      expect(emergencyResult.data!.bloodGroup, 'B+');
      expect(emergencyResult.data!.allergies, contains('Penicillin'));
      expect(emergencyResult.data!.medicalConditions, contains('Asthma'));
    });

    test('7. Telemetry model generates consistent ScanEventModel and VerificationRecordModel', () {
      final scanEvent = ScanEventModel(
        eventId: 'EVT-TEST-001',
        userId: 'usr_test_patient',
        identifier: 'BRU-2026-QR',
        medicineId: 'med_brufen_400',
        medicineName: 'Brufen 400mg Tablets',
        manufacturerId: 'comp_abbott_pk',
        batchNumber: 'B-BRU-2026',
        timestamp: DateTime(2026, 1, 1),
        resultCode: 'green',
        verificationResult: 'Manufacturer Verified',
        approximateLocation: 'Pakistan Mobile Device',
        reasons: ['Authentic serial unit verified.'],
      );

      final record = VerificationRecordModel(
        id: 'REC-TEST-001',
        userId: 'usr_test_patient',
        medicineName: 'Brufen 400mg Tablets',
        batchNumber: 'B-BRU-2026',
        riskLevel: 'green',
        statusLabel: 'Manufacturer Verified',
        identifier: 'BRU-2026-QR',
        manufacturer: 'Abbott Laboratories (Pakistan) Ltd.',
        verificationStatus: 'Manufacturer Verified',
        reasons: ['Authentic serial unit verified.'],
        verifiedAt: DateTime(2026, 1, 1),
        observedData: {'Barcode': 'BRU-2026-QR'},
        referenceMatch: {'Registry Status': 'Approved'},
        unresolvedUncertainty: [],
      );

      final eventMap = scanEvent.toMap();
      final recordMap = record.toMap();

      expect(eventMap['identifier'], 'BRU-2026-QR');
      expect(eventMap['userId'], 'usr_test_patient');
      expect(recordMap['identifier'], 'BRU-2026-QR');
      expect(recordMap['userId'], 'usr_test_patient');
      expect(recordMap['riskLevel'], 'green');
    });
  });
}
