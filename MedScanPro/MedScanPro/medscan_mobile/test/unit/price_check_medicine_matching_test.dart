import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/models/medicine_model.dart';
import 'package:medscan_mobile/repositories/medicine_lookup_repository.dart';

void main() {
  group('Price Check Medicine Matching & Price Consistency Tests (Step 120)', () {
    final calpolDoc = MedicineModel(
      medicineId: 'med_calpol_500',
      manufacturerId: 'comp_gs_pakistan',
      companyName: 'GlaxoSmithKline Pakistan',
      brandName: 'Calpol',
      medicineName: 'Calpol 500mg Tablets',
      genericName: 'Paracetamol',
      strength: '500mg',
      dosageForm: 'Tablet',
      registrationInfo: 'Reg # 001235',
      referencePrice: 3.20,
      description: 'Alternative paracetamol formulation for pain and pyrexia relief.',
      status: 'approved',
      createdAt: DateTime(2025, 1, 1),
      updatedAt: DateTime(2025, 1, 1),
    );

    final panadolDoc = MedicineModel(
      medicineId: 'med_panadol_500',
      manufacturerId: 'comp_gs_pakistan',
      companyName: 'GlaxoSmithKline Pakistan',
      brandName: 'Panadol',
      medicineName: 'Panadol 500mg Tablets',
      genericName: 'Paracetamol',
      strength: '500mg',
      dosageForm: 'Tablet',
      registrationInfo: 'Reg # 001234',
      referencePrice: 3.50,
      description: 'Analgesic and antipyretic for mild to moderate pain and fever.',
      status: 'approved',
      createdAt: DateTime(2025, 1, 1),
      updatedAt: DateTime(2025, 1, 1),
    );

    final panadolExtraDoc = MedicineModel(
      medicineId: 'med_panadol_extra',
      manufacturerId: 'comp_gs_pakistan',
      companyName: 'GlaxoSmithKline Pakistan',
      brandName: 'Panadol Extra',
      medicineName: 'Panadol Extra 500mg/65mg Tablets',
      genericName: 'Paracetamol + Caffeine',
      strength: '500mg/65mg',
      dosageForm: 'Tablet',
      registrationInfo: '012345',
      referencePrice: 48.0,
      description: 'Analgesic combination formulation.',
      status: 'approved',
      createdAt: DateTime(2025, 1, 1),
      updatedAt: DateTime(2025, 1, 1),
    );

    late MedicineLookupRepository repo;

    setUp(() {
      repo = MedicineLookupRepository(null, [calpolDoc, panadolDoc, panadolExtraDoc]);
    });

    // Test 1: Calpol search returns Calpol with exact price 3.20
    test('1. Searching for "Calpol" returns Calpol 500mg with referencePrice = 3.20', () async {
      final results = await repo.searchMedicines('Calpol');
      expect(results, isNotEmpty);

      final matched = results.first;
      expect(matched.medicineId, 'med_calpol_500');
      expect(matched.brandName, 'Calpol');
      expect(matched.medicineName, 'Calpol 500mg Tablets');
      expect(matched.referencePrice, 3.20);
      expect(matched.companyName, 'GlaxoSmithKline Pakistan');
      expect(matched.strength, '500mg');
    });

    // Test 2: Never substitute Panadol when user searches Calpol
    test('2. Searching for "Calpol" never silently substitutes Panadol', () async {
      final results = await repo.searchMedicines('Calpol');
      expect(results, isNotEmpty);

      for (final med in results) {
        expect(med.brandName.toLowerCase(), isNot('panadol'));
        expect(med.medicineId, isNot('med_panadol_500'));
      }
    });

    // Test 3: Panadol search returns Panadol with referencePrice = 3.50
    test('3. Searching for "Panadol" returns Panadol 500mg with referencePrice = 3.50', () async {
      final results = await repo.searchMedicines('Panadol');
      expect(results, isNotEmpty);

      final matched = results.firstWhere((m) => m.brandName == 'Panadol');
      expect(matched.medicineId, 'med_panadol_500');
      expect(matched.referencePrice, 3.50);
      expect(matched.medicineName, 'Panadol 500mg Tablets');
    });

    // Test 4: All selected medicine fields originate from the same document
    test('4. Selected medicine fields originate consistently from the same document', () async {
      final results = await repo.searchMedicines('Calpol');
      final med = results.first;

      // Invariant: docId, name, brand, manufacturer, strength and price must be co-located
      expect(med.medicineId, equals(calpolDoc.medicineId));
      expect(med.medicineName, equals(calpolDoc.medicineName));
      expect(med.companyName, equals(calpolDoc.companyName));
      expect(med.strength, equals(calpolDoc.strength));
      expect(med.referencePrice, equals(calpolDoc.referencePrice));
    });

    // Test 5: Unknown medicine query returns empty without falling back to a different brand
    test('5. Non-existent medicine query returns empty results without brand fallback', () async {
      final results = await repo.searchMedicines('CompletelyUnknownMedicineXYZ');
      expect(results, isEmpty);
    });

    // Test 6: Updated price propagation (e.g. approved price update 3.20 -> 3.80)
    test('6. Simulates approved price update propagation from 3.20 to 3.80', () async {
      final updatedCalpolDoc = MedicineModel(
        medicineId: 'med_calpol_500',
        manufacturerId: 'comp_gs_pakistan',
        companyName: 'GlaxoSmithKline Pakistan',
        brandName: 'Calpol',
        medicineName: 'Calpol 500mg Tablets',
        genericName: 'Paracetamol',
        strength: '500mg',
        dosageForm: 'Tablet',
        registrationInfo: 'Reg # 001235',
        referencePrice: 3.80, // Approved statutory price increase
        description: 'Alternative paracetamol formulation.',
        status: 'approved',
        createdAt: DateTime(2025, 1, 1),
        updatedAt: DateTime(2026, 11, 16),
      );

      final repoWithUpdatedPrice = MedicineLookupRepository(null, [updatedCalpolDoc]);
      final results = await repoWithUpdatedPrice.searchMedicines('Calpol');

      expect(results, isNotEmpty);
      expect(results.first.referencePrice, 3.80);
      expect(results.first.referencePrice, isNot(3.20));
    });

    // Test 7: Static bundled reference catalog also has 3.20 and 3.50
    test('7. Static reference medicines have matching unit prices (Calpol: 3.20, Panadol: 3.50)', () {
      final calpolStatic = MedicineLookupRepository.staticReferenceMedicines
          .firstWhere((m) => m.medicineId == 'med_calpol_500');
      expect(calpolStatic.referencePrice, 3.20);

      final panadolStatic = MedicineLookupRepository.staticReferenceMedicines
          .firstWhere((m) => m.medicineId == 'med_panadol_500');
      expect(panadolStatic.referencePrice, 3.50);
    });
  });
}
