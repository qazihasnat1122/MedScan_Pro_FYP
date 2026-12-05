# W7-11: Batch Recall Mobile Bug Investigation & Resolution

**Milestone:** W7 — Full Local Firebase Integration & FYP Demonstration  
**Component:** `medscan_mobile/lib/repositories/medicine_lookup_repository.dart`  
**Engine:** `medscan_mobile/lib/services/verification_engine.dart`  
**Classification:** Critical Functionality Defect  

---

## 1. Problem Statement

During the W7 cross-verification audit, a critical defect was detected:
When an administrator executes an emergency recall on a medicine batch (e.g. `B-RECALL-99`), the batch status in Cloud Firestore is set to `'recalled'`.
However, when a consumer scanned `B-RECALL-99` in the Flutter mobile application, the mobile application reported:
`NO_REFERENCE_FOUND` or `LIMITED_VERIFICATION`, completely failing to display the red **RECALLED / SUSPICIOUS** warning screen.

---

## 2. Root Cause Analysis

Inspection of `verification_engine.dart` (lines 355–365) revealed that the engine contains explicit logic for recalled batches:
```dart
if (matchedBatch.status.toLowerCase() != 'active') {
  return VerificationResult(
    status: VerificationStatus.suspiciousDetected,
    title: 'Batch Recalled or Inactive',
    explanation: 'This batch has been marked as recalled by regulatory authorities...',
    ...
  );
}
```

However, in `medicine_lookup_repository.dart` (lines 772–777), the database query was defined as:
```dart
// BUGGY QUERY:
final snapshot = await db
    .collection('batches')
    .where('status', isEqualTo: 'active') // <-- ROOT CAUSE
    .get()
    .timeout(const Duration(seconds: 3));
```

Because of `.where('status', isEqualTo: 'active')`, the Firestore query engine filtered out any batch where `status != 'active'`. Thus:
1. `searchBatches('med_panadol_500', 'B-RECALL-99')` returned an empty list `[]`.
2. `verification_engine.dart` never received the batch record.
3. The engine assumed the batch did not exist rather than recognizing it had been recalled!

---

## 3. Resolution & Verification

1. **Query Filter Removal**:
   Removed `.where('status', isEqualTo: 'active')` so all batches matching the scanned identifier are retrieved.
2. **Timeout Relaxation**:
   Relaxed network query timeout from 3 seconds to 8 seconds to handle local Wi-Fi cold starts.
3. **Verification**:
   With the fix in place, `searchBatches` returns the batch doc with `status: 'recalled'`. `verification_engine.dart` successfully flags `suspiciousDetected` and alerts the patient.
