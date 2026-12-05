import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/models/medicine_model.dart';
import 'package:medscan_mobile/repositories/medicine_lookup_repository.dart';

void main() {
  group('MedicineLookupRepository - Same Salt Alternative Finder Tests', () {
    late MedicineLookupRepository repository;

    final mockGetryl = MedicineModel(
      medicineId: 'med_getryl_2mg',
      manufacturerId: 'comp_getz_pharma',
      companyName: 'Getz Pharma Pakistan',
      brandName: 'Getryl',
      medicineName: 'Getryl 2mg Tablets',
      genericName: 'Glimepiride',
      strength: '2mg',
      dosageForm: 'Tablet',
      registrationInfo: '034567',
      referencePrice: 12.0,
      description: 'Sulfonylurea oral hypoglycemic agent.',
      status: 'approved',
      createdAt: DateTime(2026, 1, 25),
      updatedAt: DateTime(2026, 1, 25),
    );

    setUp(() {
      repository = MedicineLookupRepository();
    });

    // 1. Getryl found with zero alternatives
    test('1. Getryl found from Firestore with zero alternatives', () async {
      final repoWithGetryl = MedicineLookupRepository(null, [mockGetryl]);
      final result = await repoWithGetryl.findSameSaltAlternatives('Getryl');

      expect(result.searchedQuery, 'Getryl');
      expect(result.sourceMedicine, isNotNull);
      expect(result.sourceMedicine!.brandName, 'Getryl');
      expect(result.sourceMedicine!.medicineName, 'Getryl 2mg Tablets');
      expect(result.activeSalt.toLowerCase(), 'glimepiride');
      expect(result.isSourceFromFirestore, isTrue);

      // Must have zero alternatives since no other Glimepiride medicine exists
      expect(result.totalCount, 0);
      expect(result.exactMatches.isEmpty, isTrue);
      expect(result.otherFormulations.isEmpty, isTrue);
      expect(result.hasNetworkOrFirestoreError, isFalse);
    });

    // 2. Unknown medicine not found
    test('2. Unknown medicine query returns not-found with no network error', () async {
      final result = await repository.findSameSaltAlternatives('NonExistentMedXYZ');

      expect(result.searchedQuery, 'NonExistentMedXYZ');
      expect(result.sourceMedicine, isNull);
      expect(result.totalCount, 0);
      expect(result.exactMatches.isEmpty, isTrue);
      expect(result.otherFormulations.isEmpty, isTrue);
      expect(result.hasNetworkOrFirestoreError, isFalse);
    });

    // 3. Panadol found with alternatives
    test('3. Panadol found with matching formulation alternatives and excludes itself', () async {
      final result = await repository.findSameSaltAlternatives('Panadol');

      expect(result.searchedQuery, 'Panadol');
      expect(result.sourceMedicine, isNotNull);
      expect(result.sourceMedicine!.brandName, 'Panadol');
      expect(result.activeSalt.toLowerCase(), contains('paracetamol'));

      // Panadol itself must be excluded from alternatives
      final allCandidateIds = [
        ...result.exactMatches.map((c) => c.medicine.medicineId),
        ...result.otherFormulations.map((c) => c.medicine.medicineId),
      ];
      expect(allCandidateIds.contains('med_panadol_500'), isFalse);

      // Alternatives must be present (e.g. Calpol 500mg)
      expect(result.totalCount, greaterThan(0));
      expect(result.exactMatches.isNotEmpty, isTrue);
      final hasCalpol = result.exactMatches.any(
        (c) => c.medicine.brandName.toLowerCase() == 'calpol',
      );
      expect(hasCalpol, isTrue);
    });

    // 4. Firestore vs Reference source badge correctness
    test('4. Source badge correctly identifies Firestore vs Reference origins', () async {
      // A: Firestore medicine (Getryl)
      final repoWithFirestore = MedicineLookupRepository(null, [mockGetryl]);
      final firestoreResult = await repoWithFirestore.findSameSaltAlternatives('Getryl');
      expect(firestoreResult.sourceMedicine, isNotNull);
      expect(firestoreResult.isSourceFromFirestore, isTrue);

      // B: Reference-only medicine (Brufen)
      final refResult = await repository.findSameSaltAlternatives('Brufen');
      expect(refResult.sourceMedicine, isNotNull);
      expect(refResult.sourceMedicine!.brandName, 'Brufen');
      expect(refResult.isSourceFromFirestore, isFalse);
    });

    // 5. Firestore error distinguished from empty results
    test('5. Firestore error is explicitly distinguished from normal empty results', () async {
      // Normal empty query: not found, but NO error
      final normalResult = await repository.findSameSaltAlternatives('UnknownMed999');
      expect(normalResult.hasNetworkOrFirestoreError, isFalse);
      expect(normalResult.errorMessage, isNull);

      // Simulated Firestore connection failure
      final errorRepo = MedicineLookupRepository(null, null, true);
      final errorResult = await errorRepo.findSameSaltAlternatives('UnknownMed999');
      expect(errorResult.hasNetworkOrFirestoreError, isTrue);
      expect(errorResult.errorMessage, isNotNull);
      expect(errorResult.errorMessage!.toLowerCase(), contains('firestore'));
    });

    test('Augmentin co-amoxiclav matching with Curam', () async {
      final result = await repository.findSameSaltAlternatives('Augmentin');
      expect(result.sourceMedicine, isNotNull);
      final curamMatches = [
        ...result.exactMatches,
        ...result.otherFormulations,
      ].where((c) => c.medicine.brandName.toLowerCase() == 'curam').toList();
      expect(curamMatches.isNotEmpty, isTrue);
    });
  });
}
