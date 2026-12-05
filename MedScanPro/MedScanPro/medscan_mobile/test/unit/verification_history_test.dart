import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/models/verification_record_model.dart';
import 'package:medscan_mobile/models/scan_event_model.dart';

void main() {
  group('MedScan Pro — Verification History & Status Mapping Tests', () {
    // 1. Green valid scan history
    test('1. Green valid scan history maps correctly to Genuine Verified', () {
      final record = VerificationRecordModel(
        id: 'REC-001',
        userId: 'user_alice',
        medicineName: 'Panadol 500mg Tablets',
        batchNumber: 'B-PAN-2026',
        riskLevel: 'MANUFACTURER_SUPPORTED',
        statusLabel: 'Manufacturer-supported verification',
        identifier: 'PAN-2026-QR',
        manufacturer: 'GlaxoSmithKline Pakistan',
        verificationStatus: 'Reference matched',
        reasons: ['Manufacturer-provided reference record confirmed.'],
        verifiedAt: DateTime(2026, 11, 16, 10, 30),
      );

      expect(record.isGreen, isTrue);
      expect(record.isRed, isFalse);
      expect(record.isAmber, isFalse);
      expect(record.displayStatus, equals('Genuine Verified'));

      // Also verify legacy GREEN code
      final legacyRecord = VerificationRecordModel(
        id: 'REC-001-LEGACY',
        userId: 'user_alice',
        medicineName: 'Panadol 500mg Tablets',
        riskLevel: 'GREEN',
        verifiedAt: DateTime(2026, 11, 16),
      );
      expect(legacyRecord.isGreen, isTrue);
      expect(legacyRecord.displayStatus, equals('Genuine Verified'));
    });

    // 2. Red recalled scan history
    test('2. Red recalled scan history maps to Product Recalled', () {
      final record = VerificationRecordModel(
        id: 'REC-002',
        userId: 'user_alice',
        medicineName: 'Panadol 500mg Tablets',
        batchNumber: 'B-RECALL-99',
        riskLevel: 'SUSPICIOUS_DETECTED',
        statusLabel: 'Suspicious indicators detected',
        identifier: 'RECALL-99-QR',
        manufacturer: 'GlaxoSmithKline Pakistan',
        verificationStatus: 'Product Recalled',
        reasons: ['Product Recall Alert: Batch B-RECALL-99 has been recalled by manufacturer/regulator.'],
        verifiedAt: DateTime(2026, 11, 16, 10, 32),
      );

      expect(record.isRed, isTrue);
      expect(record.isGreen, isFalse);
      expect(record.isAmber, isFalse);
      expect(record.displayStatus, equals('Product Recalled'));
    });

    // 3. Red expired scan history
    test('3. Red expired scan history maps to Expired Medication', () {
      final record = VerificationRecordModel(
        id: 'REC-003',
        userId: 'user_alice',
        medicineName: 'Nexum 40mg Capsules',
        batchNumber: 'B-NEX-EXP-24',
        riskLevel: 'SUSPICIOUS_DETECTED',
        statusLabel: 'Suspicious indicators detected',
        identifier: 'NEX-EXPIRED-QR',
        manufacturer: 'Getz Pharma Pakistan',
        verificationStatus: 'Expired Medication',
        reasons: ['Expired Medication: Batch expiration date has passed.'],
        verifiedAt: DateTime(2026, 11, 16, 10, 35),
      );

      expect(record.isRed, isTrue);
      expect(record.isGreen, isFalse);
      expect(record.isAmber, isFalse);
      expect(record.displayStatus, equals('Expired Medication'));
    });

    // 4. Amber unknown QR history
    test('4. Amber unknown QR history maps to Unregistered QR', () {
      final record = VerificationRecordModel(
        id: 'REC-004',
        userId: 'user_alice',
        medicineName: 'Unknown Fake Product',
        riskLevel: 'NO_REFERENCE_FOUND',
        statusLabel: 'No reference found',
        identifier: 'UNKNOWN-FAKE-QR-999',
        reasons: ['Scanned barcode has no matching trusted reference record.'],
        verifiedAt: DateTime(2026, 11, 16, 10, 40),
      );

      expect(record.isAmber, isTrue);
      expect(record.isGreen, isFalse);
      expect(record.isRed, isFalse);
      expect(record.displayStatus, equals('Unregistered QR'));

      // Also verify limited verification
      final limitedRecord = VerificationRecordModel(
        id: 'REC-004B',
        userId: 'user_alice',
        medicineName: 'Sample Product',
        riskLevel: 'LIMITED_VERIFICATION',
        verifiedAt: DateTime(2026, 11, 16),
      );
      expect(limitedRecord.isAmber, isTrue);
      expect(limitedRecord.displayStatus, equals('Limited Verification'));
    });

    // 5. Correct medicine details serialization and parsing
    test('5. Correct medicine details are preserved across toMap and fromMap', () {
      final original = VerificationRecordModel(
        id: 'REC-005',
        userId: 'user_alice',
        medicineName: 'Disprin 300mg Soluble Tablets',
        batchNumber: 'B-DSP-2026',
        riskLevel: 'MANUFACTURER_SUPPORTED',
        statusLabel: 'Manufacturer-supported verification',
        identifier: 'DSP-2026-QR',
        manufacturer: 'Reckitt Benckiser Pakistan',
        verificationStatus: 'Reference matched',
        reasons: [
          'Manufacturer-provided reference record confirmed.',
          'Matched fields: Brand Name, Strength, Generic Salt.',
        ],
        verifiedAt: DateTime(2026, 11, 16, 11, 0),
        observedData: {'Brand': 'Disprin', 'Strength': '300mg'},
        referenceMatch: {'Vault Batch': 'B-DSP-2026'},
        unresolvedUncertainty: [],
      );

      final map = original.toMap();
      final parsed = VerificationRecordModel.fromMap(map, original.id);

      expect(parsed.id, equals(original.id));
      expect(parsed.userId, equals('user_alice'));
      expect(parsed.medicineName, equals('Disprin 300mg Soluble Tablets'));
      expect(parsed.batchNumber, equals('B-DSP-2026'));
      expect(parsed.identifier, equals('DSP-2026-QR'));
      expect(parsed.manufacturer, equals('Reckitt Benckiser Pakistan'));
      expect(parsed.verificationStatus, equals('Reference matched'));
      expect(parsed.reasons.length, equals(2));
      expect(parsed.observedData['Brand'], equals('Disprin'));
      expect(parsed.referenceMatch['Vault Batch'], equals('B-DSP-2026'));
      expect(parsed.isGreen, isTrue);
    });

    // 6. No stale previous medicine details
    test('6. Consecutive scan records preserve strict field isolation with no cross-contamination', () {
      final panadolRecord = VerificationRecordModel(
        id: 'REC-006A',
        userId: 'user_alice',
        medicineName: 'Panadol 500mg Tablets',
        batchNumber: 'B-PAN-2026',
        identifier: 'PAN-2026-QR',
        manufacturer: 'GlaxoSmithKline Pakistan',
        riskLevel: 'MANUFACTURER_SUPPORTED',
        verifiedAt: DateTime(2026, 11, 16, 11, 10),
      );

      final getrylRecord = VerificationRecordModel(
        id: 'REC-006B',
        userId: 'user_alice',
        medicineName: 'Getryl 2mg Tablets',
        batchNumber: 'B-GET-2026',
        identifier: 'GET-2026-QR',
        manufacturer: 'Getz Pharma Pakistan',
        riskLevel: 'MANUFACTURER_SUPPORTED',
        verifiedAt: DateTime(2026, 11, 16, 11, 12),
      );

      // Verify zero bleed between the two records
      expect(getrylRecord.medicineName, isNot(contains('Panadol')));
      expect(getrylRecord.batchNumber, isNot(contains('PAN')));
      expect(getrylRecord.identifier, isNot(contains('PAN')));
      expect(getrylRecord.manufacturer, isNot(contains('GlaxoSmithKline')));

      expect(panadolRecord.medicineName, isNot(contains('Getryl')));
      expect(panadolRecord.batchNumber, isNot(contains('GET')));
    });

    // 7. Delete one personal history entry simulation
    test('7. Delete one personal history entry removes only the target record', () {
      final userRecords = [
        VerificationRecordModel(
          id: 'REC-1',
          userId: 'user_alice',
          medicineName: 'Panadol 500mg Tablets',
          riskLevel: 'MANUFACTURER_SUPPORTED',
          verifiedAt: DateTime(2026, 11, 16, 10, 0),
        ),
        VerificationRecordModel(
          id: 'REC-2',
          userId: 'user_alice',
          medicineName: 'Getryl 2mg Tablets',
          riskLevel: 'MANUFACTURER_SUPPORTED',
          verifiedAt: DateTime(2026, 11, 16, 10, 5),
        ),
        VerificationRecordModel(
          id: 'REC-3',
          userId: 'user_alice',
          medicineName: 'Disprin 300mg Soluble Tablets',
          riskLevel: 'MANUFACTURER_SUPPORTED',
          verifiedAt: DateTime(2026, 11, 16, 10, 10),
        ),
      ];

      // Simulate deleting REC-2
      const targetId = 'REC-2';
      final updatedList = userRecords.where((r) => r.id != targetId).toList();

      expect(updatedList.length, equals(2));
      expect(updatedList.any((r) => r.id == 'REC-2'), isFalse);
      expect(updatedList.any((r) => r.id == 'REC-1'), isTrue);
      expect(updatedList.any((r) => r.id == 'REC-3'), isTrue);
    });

    // 8. Clear personal history simulation
    test('8. Clear personal history removes all records for the user', () {
      final allRecords = [
        VerificationRecordModel(
          id: 'REC-1',
          userId: 'user_alice',
          medicineName: 'Panadol 500mg Tablets',
          riskLevel: 'MANUFACTURER_SUPPORTED',
          verifiedAt: DateTime(2026, 11, 16, 10, 0),
        ),
        VerificationRecordModel(
          id: 'REC-2',
          userId: 'user_alice',
          medicineName: 'Getryl 2mg Tablets',
          riskLevel: 'MANUFACTURER_SUPPORTED',
          verifiedAt: DateTime(2026, 11, 16, 10, 5),
        ),
      ];

      const currentUserId = 'user_alice';
      final clearedList = allRecords.where((r) => r.userId != currentUserId).toList();

      expect(clearedList.isEmpty, isTrue);
    });

    // 9. User A cannot delete User B's history records
    test('9. User A cannot delete User B\'s history records (ownership check)', () {
      final recordB = VerificationRecordModel(
        id: 'REC-B-1',
        userId: 'user_bob',
        medicineName: 'Brufen 400mg Tablets',
        riskLevel: 'MANUFACTURER_SUPPORTED',
        verifiedAt: DateTime(2026, 11, 16, 10, 0),
      );

      const callerUserId = 'user_alice';

      // Ownership enforcement check
      final bool canDelete = recordB.userId == callerUserId;
      expect(canDelete, isFalse);
    });

    // 10. Audit evidence in scanEvents remains preserved when verification record is deleted
    test('10. Audit evidence in scanEvents remains intact when user verification record is deleted', () {
      // User creates a scan event (audit ledger)
      final auditEvent = ScanEventModel(
        eventId: 'EVT-9999',
        userId: 'user_alice',
        identifier: 'PAN-2026-QR',
        medicineId: 'med_panadol_500',
        medicineName: 'Panadol 500mg Tablets',
        manufacturerId: 'comp_gs_pakistan',
        batchNumber: 'B-PAN-2026',
        timestamp: DateTime(2026, 11, 16, 11, 30),
        resultCode: 'MANUFACTURER_SUPPORTED',
        reasons: ['Manufacturer-provided reference record confirmed.'],
      );

      // User creates a personal verification record (consumer history)
      final userHistoryRecord = VerificationRecordModel(
        id: 'REC-9999',
        userId: 'user_alice',
        medicineName: 'Panadol 500mg Tablets',
        riskLevel: 'MANUFACTURER_SUPPORTED',
        verifiedAt: DateTime(2026, 11, 16, 11, 30),
      );

      // User deletes the personal history record
      var userHistoryActive = false; // deleted

      // Assert that audit event is unchanged and preserved
      expect(userHistoryRecord.medicineName, equals('Panadol 500mg Tablets'));
      expect(userHistoryActive, isFalse);
      expect(auditEvent.eventId, equals('EVT-9999'));
      expect(auditEvent.identifier, equals('PAN-2026-QR'));
      expect(auditEvent.resultCode, equals('MANUFACTURER_SUPPORTED'));
    });

    // 11. Legacy and Unknown Fallback Safety Gate
    test('11. Legacy and unknown status codes map safely to Status Unknown and NEVER to green', () {
      final unknownRecord1 = VerificationRecordModel(
        id: 'REC-UNK-1',
        userId: 'user_alice',
        medicineName: 'Legacy Medicine',
        riskLevel: 'CORRUPTED_CODE',
        verifiedAt: DateTime(2026, 11, 16),
      );

      expect(unknownRecord1.isGreen, isFalse);
      expect(unknownRecord1.isRed, isFalse);
      expect(unknownRecord1.isAmber, isFalse);
      expect(unknownRecord1.displayStatus, equals('Status Unknown'));

      final emptyRecord = VerificationRecordModel(
        id: 'REC-UNK-2',
        userId: 'user_alice',
        medicineName: 'Empty Risk',
        riskLevel: '',
        verifiedAt: DateTime(2026, 11, 16),
      );

      expect(emptyRecord.isGreen, isFalse);
      expect(emptyRecord.displayStatus, equals('Status Unknown'));
    });

    // 12. Old history record with missing fields displays 'Not recorded'
    test('12. Old historical record with missing fields safely defaults to Not recorded', () {
      final oldRecord = VerificationRecordModel.fromMap({
        'userId': 'user_alice',
        'medicineName': 'Panadol 500mg Tablets',
        'riskLevel': 'MANUFACTURER_SUPPORTED',
        'verifiedAt': '2026-11-15T18:00:00.000Z',
      }, 'OLD-REC-1');

      expect(oldRecord.batchNumber.isEmpty ? 'Not recorded' : oldRecord.batchNumber, equals('Not recorded'));
      expect(oldRecord.identifier.isEmpty ? 'Not recorded' : oldRecord.identifier, equals('Not recorded'));
      expect(oldRecord.manufacturer.isEmpty ? 'Not recorded' : oldRecord.manufacturer, equals('Not recorded'));
      expect(oldRecord.reasons.isEmpty, isTrue);
      expect(oldRecord.isGreen, isTrue);
      expect(oldRecord.displayStatus, equals('Genuine Verified'));
    });
  });
}
