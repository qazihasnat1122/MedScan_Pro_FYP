import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/models/medicine_model.dart';
import 'package:medscan_mobile/models/interaction_model.dart';
import 'package:medscan_mobile/services/drug_interaction_engine.dart';

MedicineModel createTestMedicine({
  required String id,
  required String name,
  required String brand,
  required String generic,
  required String strength,
  String form = 'Tablet',
  String company = 'GlaxoSmithKline Pakistan',
}) {
  return MedicineModel(
    medicineId: id,
    manufacturerId: 'mfg_test',
    companyName: company,
    brandName: brand,
    medicineName: name,
    genericName: generic,
    strength: strength,
    dosageForm: form,
    registrationInfo: 'REG-$id',
    referencePrice: 10.0,
    description: 'Test pharmaceutical monograph',
    status: 'approved',
    createdAt: DateTime(2025, 1, 1),
    updatedAt: DateTime(2025, 1, 1),
  );
}

void main() {
  group('MedScan Pro Step 125 — Drug–Drug Interaction Engine & Safety Tests', () {
    // Standard test medicines matching 100-medicine catalog
    final panadol = createTestMedicine(
      id: 'med_panadol_500',
      name: 'Panadol 500mg Tablets',
      brand: 'Panadol',
      generic: 'Paracetamol',
      strength: '500mg',
    );

    final calpol = createTestMedicine(
      id: 'med_calpol_500',
      name: 'Calpol 500mg Tablets',
      brand: 'Calpol',
      generic: 'Paracetamol',
      strength: '500mg',
    );

    final panadolExtra = createTestMedicine(
      id: 'med_panadol_extra',
      name: 'Panadol Extra 500mg/65mg Tablets',
      brand: 'Panadol Extra',
      generic: 'Paracetamol + Caffeine',
      strength: '500mg/65mg',
    );

    final brufen = createTestMedicine(
      id: 'med_brufen_400',
      name: 'Brufen 400mg Tablets',
      brand: 'Brufen',
      generic: 'Ibuprofen',
      strength: '400mg',
      company: 'Abbott Laboratories Pakistan',
    );

    final disprin = createTestMedicine(
      id: 'med_disprin_300',
      name: 'Disprin 300mg Soluble Tablets',
      brand: 'Disprin',
      generic: 'Aspirin (Acetylsalicylic Acid)',
      strength: '300mg',
      company: 'Reckitt Benckiser Pakistan',
    );

    final novidat = createTestMedicine(
      id: 'med_novidat_500',
      name: 'Novidat 500mg Tablets',
      brand: 'Novidat',
      generic: 'Ciprofloxacin',
      strength: '500mg',
      company: 'Sami Pharmaceuticals',
    );

    final risek = createTestMedicine(
      id: 'med_risek_20',
      name: 'Risek 20mg Capsules',
      brand: 'Risek',
      generic: 'Omeprazole',
      strength: '20mg',
      form: 'Capsule',
      company: 'Getz Pharma Pakistan',
    );

    final zithromax = createTestMedicine(
      id: 'med_zithromax_500',
      name: 'Zithromax 500mg Tablets',
      brand: 'Zithromax',
      generic: 'Azithromycin',
      strength: '500mg',
      company: 'Pfizer Pakistan',
    );

    final lipitor = createTestMedicine(
      id: 'med_lipitor_20',
      name: 'Lipitor 20mg Tablets',
      brand: 'Lipitor',
      generic: 'Atorvastatin Calcium',
      strength: '20mg',
      company: 'Pfizer Pakistan',
    );

    final augmentin = createTestMedicine(
      id: 'med_augmentin_625',
      name: 'Augmentin 625mg Tablets',
      brand: 'Augmentin',
      generic: 'Amoxicillin + Clavulanic Acid',
      strength: '625mg',
    );

    final coumadin = createTestMedicine(
      id: 'med_coumadin_5',
      name: 'Coumadin 5mg Tablets',
      brand: 'Coumadin',
      generic: 'Warfarin',
      strength: '5mg',
      company: 'Bristol-Myers Squibb',
    );

    final unindexedMed = createTestMedicine(
      id: 'med_unindexed_xyz',
      name: 'Experimental Compound XYZ',
      brand: 'CompoundXYZ',
      generic: 'Unknown Investigational NCE',
      strength: '10mg',
    );

    // ── Test 1: Single Medicine Evaluates Safely Without Pairwise Results ──
    test('1. Single medicine alone does not produce pairwise interaction results', () {
      final report = DrugInteractionEngine.evaluate(selectedMedicines: [panadol]);

      expect(report.selectedMedicines.length, 1);
      expect(report.isEmpty, isTrue);
      expect(report.duplicateWarnings.isEmpty, isTrue);
      expect(report.confirmedInteractions.isEmpty, isTrue);
      expect(report.unmappedOrIncompletePairs.isEmpty, isTrue);
      expect(report.educationalDisclaimer, contains('Educational clinical screening tool only'));
    });

    // ── Test 2: Duplicate Active Ingredient Detection (Panadol + Calpol) ──
    test('2. Panadol + Calpol detects duplicate Paracetamol active ingredient', () {
      final report = DrugInteractionEngine.evaluate(selectedMedicines: [panadol, calpol]);

      expect(report.duplicateWarnings.isNotEmpty, isTrue);
      final dup = report.duplicateWarnings.first;
      expect(dup.isDuplicateIngredient, isTrue);
      expect(dup.ingredientA, 'paracetamol');
      expect(dup.ingredientB, 'paracetamol');
      expect(dup.severity, InteractionSeverity.duplicateIngredient);
      expect(dup.headline, contains('Duplicate Active Ingredient: PARACETAMOL'));
      expect(dup.clinicalRisk, contains('hepatotoxicity'));
      expect(dup.clinicalManagement, contains('Do not combine'));
      expect(dup.evidence?.sourceName, contains('British National Formulary'));
    });

    // ── Test 3: Combination Medicines Normalization ──
    test('3. Combination medicines normalize all active ingredients correctly', () {
      // Panadol Extra contains Paracetamol + Caffeine
      final ingredientsExtra = DrugInteractionEngine.extractNormalizedIngredients(panadolExtra);
      expect(ingredientsExtra, contains('paracetamol'));
      expect(ingredientsExtra, contains('caffeine'));

      // Augmentin contains Amoxicillin + Clavulanic Acid
      final ingredientsAug = DrugInteractionEngine.extractNormalizedIngredients(augmentin);
      expect(ingredientsAug, contains('amoxicillin'));
      expect(ingredientsAug, contains('clavulanic_acid'));

      // Evaluating Panadol + Panadol Extra triggers duplicate Paracetamol warning
      final comboReport = DrugInteractionEngine.evaluate(
        selectedMedicines: [panadol, panadolExtra],
      );
      expect(comboReport.duplicateWarnings.any((w) => w.ingredientA == 'paracetamol'), isTrue);
    });

    // ── Test 4: Known Major Drug–Drug Interaction (Aspirin + Warfarin) ──
    test('4. Aspirin + Warfarin detects Contraindicated Major Bleeding Risk with evidence citation', () {
      final report = DrugInteractionEngine.evaluate(selectedMedicines: [disprin, coumadin]);

      expect(report.confirmedInteractions.isNotEmpty, isTrue);
      final interaction = report.confirmedInteractions.first;
      expect(interaction.severity, InteractionSeverity.contraindicated);
      expect(interaction.headline, contains('Aspirin + Warfarin Major Bleeding Risk'));
      expect(interaction.mechanism, contains('Synergistic platelet COX-1'));
      expect(interaction.clinicalRisk, contains('hemorrhage'));
      expect(interaction.evidence?.sourceName, 'British National Formulary (BNF 84)');
      expect(interaction.evidence?.citation, contains('BNF Section 2.8.2'));
    });

    // ── Test 5: Known Major Drug–Drug Interaction (Ciprofloxacin + Ibuprofen) ──
    test('5. Ciprofloxacin + Ibuprofen detects Major Seizure Risk', () {
      final report = DrugInteractionEngine.evaluate(selectedMedicines: [novidat, brufen]);

      expect(report.confirmedInteractions.isNotEmpty, isTrue);
      final interaction = report.confirmedInteractions.firstWhere(
        (i) => i.ingredientA == 'ciprofloxacin' || i.ingredientB == 'ciprofloxacin',
      );
      expect(interaction.severity, InteractionSeverity.major);
      expect(interaction.headline, contains('Seizure Risk'));
      expect(interaction.mechanism, contains('GABA-A receptors'));
      expect(interaction.evidence?.sourceName, contains('MHRA Drug Safety Bulletin'));
    });

    // ── Test 6: Known Moderate Interaction (Azithromycin + Atorvastatin) ──
    test('6. Azithromycin + Atorvastatin detects Moderate Rhabdomyolysis Advisory', () {
      final report = DrugInteractionEngine.evaluate(selectedMedicines: [zithromax, lipitor]);

      expect(report.confirmedInteractions.isNotEmpty, isTrue);
      final interaction = report.confirmedInteractions.first;
      expect(interaction.severity, InteractionSeverity.moderate);
      expect(interaction.headline, contains('Myopathy & Rhabdomyolysis Risk'));
      expect(interaction.evidence?.sourceName, contains('British National Formulary'));
    });

    // ── Test 7: Multi-Drug Checking Across 3+ Medicines (Pairwise Combinations) ──
    test('7. Three medicines trigger all relevant pairwise comparisons', () {
      // 3 medicines: Panadol (Paracetamol), Brufen (Ibuprofen), Novidat (Ciprofloxacin)
      // Pairs evaluated:
      // (Panadol, Brufen) -> Paracetamol + Ibuprofen (Minor timing advisory)
      // (Panadol, Novidat) -> Paracetamol + Ciprofloxacin (Unmapped/No reference rule)
      // (Brufen, Novidat) -> Ibuprofen + Ciprofloxacin (Major seizure risk)
      final report = DrugInteractionEngine.evaluate(
        selectedMedicines: [panadol, brufen, novidat],
      );

      expect(report.selectedMedicines.length, 3);
      expect(report.hasHighRisk, isTrue, reason: 'Brufen + Novidat has major risk');

      // Check for Major interaction (Novidat + Brufen)
      expect(
        report.confirmedInteractions.any((i) => i.severity == InteractionSeverity.major),
        isTrue,
      );

      // Check for Minor interaction (Panadol + Brufen)
      expect(
        report.confirmedInteractions.any((i) => i.severity == InteractionSeverity.minor),
        isTrue,
      );

      // Check for Uncovered combination notice (Panadol + Novidat)
      expect(
        report.unmappedOrIncompletePairs.any(
          (p) => (p.medicineA.medicineId == panadol.medicineId && p.medicineB.medicineId == novidat.medicineId) ||
                 (p.medicineB.medicineId == panadol.medicineId && p.medicineA.medicineId == novidat.medicineId),
        ),
        isTrue,
      );
    });

    // ── Test 8: Unsupported Combinations Safe Uncertainty Notice ──
    test('8. Unsupported combinations do NOT receive false Safe messages and state missing knowledge', () {
      // Risek (Omeprazole) + Augmentin (Amoxicillin + Clavulanic Acid) has no established interaction rule
      final report = DrugInteractionEngine.evaluate(selectedMedicines: [risek, augmentin]);

      expect(report.confirmedInteractions.isEmpty, isTrue);
      expect(report.duplicateWarnings.isEmpty, isTrue);
      expect(report.unmappedOrIncompletePairs.isNotEmpty, isTrue);

      final unmapped = report.unmappedOrIncompletePairs.first;
      expect(
        unmapped.clinicalManagement,
        contains('Interaction information unavailable or incomplete. This does not mean the combination is safe.'),
      );
      expect(unmapped.severity, InteractionSeverity.unknown);
    });

    // ── Test 9: Incomplete/Unindexed Medicine Fails Safely ──
    test('9. Unindexed medicine profile fails safely with clear incomplete information notice', () {
      final report = DrugInteractionEngine.evaluate(selectedMedicines: [panadol, unindexedMed]);

      expect(report.unmappedOrIncompletePairs.isNotEmpty, isTrue);
      final notice = report.unmappedOrIncompletePairs.first;
      expect(notice.headline, contains('Incomplete Ingredient Profile'));
      expect(notice.clinicalManagement, contains('Interaction information unavailable or incomplete'));
    });

    // ── Test 10: Overall Severity State Determination ──
    test('10. Overall report severity accurately prioritizes contraindicated and duplicate risks', () {
      // Duplicate ingredient reports
      final dupReport = DrugInteractionEngine.evaluate(selectedMedicines: [panadol, calpol]);
      expect(dupReport.overallSeverity, InteractionSeverity.duplicateIngredient);

      // Contraindicated report
      final contraReport = DrugInteractionEngine.evaluate(selectedMedicines: [disprin, coumadin]);
      expect(contraReport.overallSeverity, InteractionSeverity.contraindicated);

      // Moderate report
      final modReport = DrugInteractionEngine.evaluate(selectedMedicines: [novidat, risek]);
      expect(modReport.overallSeverity, InteractionSeverity.moderate);
    });
  });
}
