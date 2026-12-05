import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/features/scan/price_check_screen.dart';
import 'package:medscan_mobile/models/medicine_model.dart';
import 'package:medscan_mobile/providers/scan_providers.dart';
import 'package:medscan_mobile/repositories/medicine_lookup_repository.dart';

void main() {
  group('PriceCheckScreen Widget Tests (Step 120)', () {
    final mockCalpol = MedicineModel(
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
      description: 'Alternative paracetamol formulation.',
      status: 'approved',
      createdAt: DateTime(2025, 1, 1),
      updatedAt: DateTime(2025, 1, 1),
    );

    final mockPanadol = MedicineModel(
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
      description: 'Analgesic and antipyretic.',
      status: 'approved',
      createdAt: DateTime(2025, 1, 1),
      updatedAt: DateTime(2025, 1, 1),
    );

    late MedicineLookupRepository mockRepo;

    setUp(() {
      mockRepo = MedicineLookupRepository(null, [mockCalpol, mockPanadol]);
    });

    Widget createTestWidget({String? medicineName, double? referencePrice}) {
      return ProviderScope(
        overrides: [
          medicineLookupProvider.overrideWithValue(mockRepo),
        ],
        child: MaterialApp(
          home: PriceCheckScreen(
            medicineName: medicineName,
            referencePrice: referencePrice,
          ),
        ),
      );
    }

    testWidgets('1. Starts with empty input when no medicineName passed', (tester) async {
      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      final textFieldFinder = find.byType(TextField).first;
      final textField = tester.widget<TextField>(textFieldFinder);
      expect(textField.controller?.text, isEmpty);
      expect(find.textContaining('Matched:'), findsNothing);
    });

    testWidgets('2. Searching "Calpol" displays Calpol with Ref Rs. 3.20 and never Panadol', (tester) async {
      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      final textFieldFinder = find.byType(TextField).first;
      await tester.enterText(textFieldFinder, 'Calpol');
      await tester.testTextInput.receiveAction(TextInputAction.done);
      await tester.pumpAndSettle();

      // Must show Calpol
      expect(find.text('Calpol 500mg Tablets'), findsOneWidget);
      expect(find.textContaining('Catalog Ref: Rs. 3.20'), findsOneWidget);
      expect(find.text('Company: GlaxoSmithKline Pakistan'), findsOneWidget);

      // Must NOT show Panadol
      expect(find.text('Panadol 500mg Tablets'), findsNothing);
      expect(find.textContaining('Rs. 3.50'), findsNothing);
    });

    testWidgets('3. Changing search query clears stale selection', (tester) async {
      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      // Search Calpol first
      final textFieldFinder = find.byType(TextField).first;
      await tester.enterText(textFieldFinder, 'Calpol');
      await tester.testTextInput.receiveAction(TextInputAction.done);
      await tester.pumpAndSettle();

      expect(find.text('Calpol 500mg Tablets'), findsOneWidget);

      // Change text to something else
      await tester.enterText(textFieldFinder, 'Brufen');
      await tester.pump();

      // Previous Calpol selection must be cleared immediately
      expect(find.text('Calpol 500mg Tablets'), findsNothing);
      expect(find.textContaining('Catalog Ref: Rs. 3.20'), findsNothing);
    });

    testWidgets('4. Non-existent medicine displays no-match helper card', (tester) async {
      await tester.pumpWidget(createTestWidget());
      await tester.pumpAndSettle();

      final textFieldFinder = find.byType(TextField).first;
      await tester.enterText(textFieldFinder, 'NonExistentMedXYZ');
      await tester.testTextInput.receiveAction(TextInputAction.done);
      await tester.pumpAndSettle();

      expect(find.textContaining('No matching formulation found'), findsOneWidget);
      expect(find.textContaining('Catalog Ref:'), findsNothing);
    });
  });
}
