import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:medscan_mobile/models/medicine_model.dart';
import 'package:medscan_mobile/providers/scan_providers.dart';
import 'package:medscan_mobile/repositories/medicine_lookup_repository.dart';
import 'package:medscan_mobile/features/medicines/interaction_checker_screen.dart';
import 'package:medscan_mobile/features/home/home_screen.dart';

void main() {
  group('InteractionCheckerScreen Widget & Navigation Tests (Step 125)', () {
    final panadol = MedicineModel(
      medicineId: 'med_panadol_500',
      manufacturerId: 'mfg_gsk',
      companyName: 'GlaxoSmithKline Pakistan',
      brandName: 'Panadol',
      medicineName: 'Panadol 500mg Tablets',
      genericName: 'Paracetamol',
      strength: '500mg',
      dosageForm: 'Tablet',
      registrationInfo: 'REG-001',
      referencePrice: 3.50,
      description: 'Analgesic',
      status: 'approved',
      createdAt: DateTime(2025, 1, 1),
      updatedAt: DateTime(2025, 1, 1),
    );

    final calpol = MedicineModel(
      medicineId: 'med_calpol_500',
      manufacturerId: 'mfg_gsk',
      companyName: 'GlaxoSmithKline Pakistan',
      brandName: 'Calpol',
      medicineName: 'Calpol 500mg Tablets',
      genericName: 'Paracetamol',
      strength: '500mg',
      dosageForm: 'Tablet',
      registrationInfo: 'REG-002',
      referencePrice: 3.20,
      description: 'Alternative paracetamol formulation',
      status: 'approved',
      createdAt: DateTime(2025, 1, 1),
      updatedAt: DateTime(2025, 1, 1),
    );

    final brufen = MedicineModel(
      medicineId: 'med_brufen_400',
      manufacturerId: 'mfg_abbott',
      companyName: 'Abbott Laboratories Pakistan',
      brandName: 'Brufen',
      medicineName: 'Brufen 400mg Tablets',
      genericName: 'Ibuprofen',
      strength: '400mg',
      dosageForm: 'Tablet',
      registrationInfo: 'REG-003',
      referencePrice: 4.50,
      description: 'Anti-inflammatory analgesic',
      status: 'approved',
      createdAt: DateTime(2025, 1, 1),
      updatedAt: DateTime(2025, 1, 1),
    );

    final testCatalog = [panadol, calpol, brufen];

    Widget createTestApp({List<MedicineModel>? initialMedicines}) {
      return ProviderScope(
        overrides: [
          medicineLookupProvider.overrideWithValue(
            MedicineLookupRepository(null, testCatalog),
          ),
        ],
        child: MaterialApp(
          home: InteractionCheckerScreen(initialMedicines: initialMedicines),
        ),
      );
    }

    testWidgets('1. Screen renders title, medical disclaimer, and search input', (tester) async {
      await tester.pumpWidget(createTestApp());
      await tester.pumpAndSettle();

      expect(find.text('Interaction Checker'), findsOneWidget);
      expect(find.byType(TextField), findsOneWidget);
      expect(find.textContaining('Educational clinical screening tool only'), findsOneWidget);
      expect(find.text('No medicines selected'), findsOneWidget);
      expect(find.text('+ Panadol'), findsOneWidget);
      expect(find.text('+ Calpol'), findsOneWidget);
    });

    testWidgets('2. Single medicine selected displays notice to add second medicine', (tester) async {
      await tester.pumpWidget(createTestApp(initialMedicines: [panadol]));
      await tester.pumpAndSettle();

      expect(find.text('Panadol 500mg Tablets'), findsOneWidget);
      expect(find.text('Selected Medicines (1)'), findsOneWidget);
      expect(find.text('Add a Second Medicine to Check Interactions'), findsOneWidget);
      expect(find.textContaining('Screening Active'), findsNothing);
    });

    testWidgets('3. Two medicines containing duplicate paracetamol render Duplicate Alert', (tester) async {
      await tester.pumpWidget(createTestApp(initialMedicines: [panadol, calpol]));
      await tester.pumpAndSettle();

      expect(find.text('Selected Medicines (2)'), findsOneWidget);
      expect(find.text('Duplicate Active Ingredient Alert'), findsOneWidget);
      expect(find.textContaining('Duplicate Active Ingredient: PARACETAMOL'), findsOneWidget);
      expect(find.textContaining('hepatotoxicity'), findsOneWidget);
    });

    testWidgets('4. Removing a medicine clears the alert and prompts for more', (tester) async {
      await tester.pumpWidget(createTestApp(initialMedicines: [panadol, calpol]));
      await tester.pumpAndSettle();

      expect(find.text('Duplicate Active Ingredient Alert'), findsOneWidget);

      // Find and tap remove icon on first medicine
      final removeButtons = find.byTooltip('Remove');
      expect(removeButtons, findsNWidgets(2));
      await tester.tap(removeButtons.first);
      await tester.pumpAndSettle();

      // Now only 1 medicine remains
      expect(find.text('Selected Medicines (1)'), findsOneWidget);
      expect(find.text('Add a Second Medicine to Check Interactions'), findsOneWidget);
      expect(find.text('Duplicate Active Ingredient Alert'), findsNothing);
    });

    testWidgets('5. Dashboard Interaction Checker card navigates to /interaction-checker and NOT /same-salt', (tester) async {
      final router = GoRouter(
        initialLocation: '/',
        routes: [
          GoRoute(
            path: '/',
            builder: (ctx, state) => const Scaffold(body: HomeScreen()),
          ),
          GoRoute(
            path: '/interaction-checker',
            builder: (ctx, state) => const Scaffold(body: Text('INTERACTION_CHECKER_SCREEN_VIEW')),
          ),
          GoRoute(
            path: '/same-salt',
            builder: (ctx, state) => const Scaffold(body: Text('SAME_SALT_VIEW')),
          ),
        ],
      );

      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            medicineLookupProvider.overrideWithValue(
              MedicineLookupRepository(null, testCatalog),
            ),
          ],
          child: MaterialApp.router(
            routerConfig: router,
          ),
        ),
      );
      await tester.pumpAndSettle();

      // Find the card titled "Interaction Checker"
      final interactionCard = find.text('Interaction Checker');
      expect(interactionCard, findsOneWidget);

      // Tap Interaction Checker card
      await tester.tap(interactionCard);
      await tester.pumpAndSettle();

      // Must have navigated to Interaction Checker screen
      expect(find.text('INTERACTION_CHECKER_SCREEN_VIEW'), findsOneWidget);
      // MUST NOT have navigated to Same Salt view
      expect(find.text('SAME_SALT_VIEW'), findsNothing);
    });

    testWidgets('6. Re-selecting an already selected medicine is prevented with SnackBar', (tester) async {
      await tester.pumpWidget(createTestApp(initialMedicines: [panadol]));
      await tester.pumpAndSettle();

      expect(find.text('Selected Medicines (1)'), findsOneWidget);

      // Tap "+ Panadol" quick add chip to search
      await tester.tap(find.text('+ Panadol'));
      await tester.pumpAndSettle();

      // Find the search result item and tap it to attempt duplicate addition
      final searchResultItem = find.widgetWithText(ListTile, 'Panadol 500mg Tablets');
      expect(searchResultItem, findsOneWidget);
      await tester.tap(searchResultItem);
      await tester.pumpAndSettle();

      // Ensure no duplicate added and SnackBar shown
      expect(find.text('Selected Medicines (1)'), findsOneWidget);
      expect(find.textContaining('already in the interaction queue'), findsOneWidget);
    });
  });
}
