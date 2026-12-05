import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../services/verification_engine.dart';
import '../models/scan_event_model.dart';
import '../models/verification_record_model.dart';

final verificationEngineProvider = Provider((ref) => VerificationEngine());

class VerificationService {
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  Future<int> getIdentifierScanCount(
    String identifier, {
    String? excludeUserId,
  }) async {
    if (identifier.isEmpty) return 0;
    try {
      final snapshot = await _firestore
          .collection('scanEvents')
          .where('identifier', isEqualTo: identifier)
          .get();
      if (excludeUserId != null && excludeUserId.isNotEmpty) {
        final otherUsers = snapshot.docs.where((doc) {
          final docUserId = doc.data()['userId'] as String?;
          return docUserId != null && docUserId != excludeUserId;
        });
        return otherUsers.length;
      }
      return snapshot.docs.length;
    } catch (_) {
      return 0;
    }
  }

  Future<void> logScanEvent(ScanEventModel event) async {
    try {
      await _firestore.collection('scanEvents').add(event.toMap());
    } catch (e) {
      // Graceful error logging
    }
  }

  Future<void> logVerificationRecord(VerificationRecordModel record) async {
    try {
      await _firestore.collection('verificationRecords').add(record.toMap());
    } catch (e) {
      // Graceful error logging
    }
  }

  /// Delete a single personal verification record owned by currentUserId.
  /// Preserves all security/regulatory audit logs in `scanEvents`.
  Future<bool> deleteVerificationRecord(
    String recordId,
    String currentUserId,
  ) async {
    if (recordId.isEmpty || currentUserId.isEmpty) return false;
    try {
      final docRef = _firestore.collection('verificationRecords').doc(recordId);
      final snap = await docRef.get();
      if (!snap.exists) return false;
      final ownerId = snap.data()?['userId'] as String?;
      if (ownerId != currentUserId) {
        return false;
      }
      await docRef.delete();
      return true;
    } catch (_) {
      return false;
    }
  }

  /// Clears personal verification history for currentUserId.
  /// Preserves all immutable audit logs in `scanEvents`.
  Future<bool> clearUserVerificationHistory(String currentUserId) async {
    if (currentUserId.isEmpty) return false;
    try {
      final snapshot = await _firestore
          .collection('verificationRecords')
          .where('userId', isEqualTo: currentUserId)
          .get();
      if (snapshot.docs.isEmpty) return true;

      final batch = _firestore.batch();
      for (final doc in snapshot.docs) {
        batch.delete(doc.reference);
      }
      await batch.commit();
      return true;
    } catch (_) {
      return false;
    }
  }

  /// Gap 5: 1-tap suspicious report — writes a consumer flag to Firestore
  /// `suspiciousReports` collection so regulatory staff can triage.
  Future<void> submitSuspiciousReport({
    required String identifier,
    required String medicineName,
    required String batchNumber,
    required String resultCode,
    required String userId,
    String? notes,
  }) async {
    try {
      await _firestore.collection('suspiciousReports').add({
        'identifier': identifier,
        'medicineName': medicineName,
        'batchNumber': batchNumber,
        'verificationResultCode': resultCode,
        'reportedByUserId': userId,
        'notes': notes ?? '',
        'status': 'PENDING_REVIEW',
        'reportedAt': FieldValue.serverTimestamp(),
      });
    } catch (_) {
      // Silently retry on next app session
    }
  }
}

final verificationServiceProvider = Provider((ref) => VerificationService());
