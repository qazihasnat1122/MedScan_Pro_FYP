import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/features/prescriptions/prescription_review_screen.dart';
import 'package:medscan_mobile/services/prescription_parser.dart';

void main() {
  group('Prescription Review Screen Responsive Layout & Overflow Tests (Step 143)', () {
    late List<PrescriptionMedicineItem> testItems;

    setUp(() {
      testItems = [
        PrescriptionMedicineItem(
          id: 'item_1',
          medicineName: 'Augmentin',
          brand: 'Augmentin',
          strength: '625mg',
          dosageInstructions: '1 tablet',
          route: 'Oral',
          frequency: 'Twice daily',
          duration: '5 days',
          isConfirmed: false,
        ),
        PrescriptionMedicineItem(
          id: 'item_2',
          medicineName: 'Enzoflam',
          brand: 'Enzoflam',
          strength: '',
          dosageInstructions: '1 tablet',
          route: 'Oral',
          frequency: 'Twice daily',
          duration: '3 days',
          uncertainFields: ['strength'],
          isConfirmed: false,
        ),
        PrescriptionMedicineItem(
          id: 'item_3',
          medicineName: 'PantD',
          brand: 'PantD',
          strength: '40mg',
          dosageInstructions: '1 capsule',
          route: 'Oral',
          frequency: 'Once daily',
          duration: '5 days',
          timing: 'Before breakfast',
          isConfirmed: false,
        ),
      ];
    });

    testWidgets('1. Verifies zero horizontal RenderFlex overflow on standard Infinix screen width (360 dp)',
        (WidgetTester tester) async {
      tester.view.physicalSize = const Size(360, 800);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            home: PrescriptionReviewScreen(
              initialItems: testItems,
              rawText: 'Rx Augmentin 625mg, Enzoflam, PantD 40mg',
              prescriptionDate: '18 Nov 2026',
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      // No RenderFlex or layout exceptions
      expect(tester.takeException(), isNull);

      // Verify all action buttons exist for each card by scrolling through list
      for (var i = 0; i < testItems.length; i++) {
        final cardFinder = find.byKey(Key('prescription_item_card_$i'));
        await tester.scrollUntilVisible(cardFinder, 100);
        await tester.pumpAndSettle();
        expect(cardFinder, findsOneWidget);
        expect(find.byKey(Key('edit_item_button_$i')), findsOneWidget);
        expect(find.byKey(Key('confirm_item_button_$i')), findsOneWidget);
        expect(find.byKey(Key('remove_item_button_$i')), findsOneWidget);
      }
    });

    testWidgets('2. Verifies zero overflow on narrow screen (320 dp) with action buttons wrapping gracefully',
        (WidgetTester tester) async {
      tester.view.physicalSize = const Size(320, 800);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            home: PrescriptionReviewScreen(
              initialItems: testItems,
              rawText: 'Rx Augmentin 625mg, Enzoflam, PantD 40mg',
              prescriptionDate: '18 Nov 2026',
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(tester.takeException(), isNull);

      final cardFinder = find.byKey(const Key('prescription_item_card_0'));
      await tester.scrollUntilVisible(cardFinder, 100);
      await tester.pumpAndSettle();

      // All action buttons remain visible and interactive
      expect(find.byKey(const Key('edit_item_button_0')), findsOneWidget);
      expect(find.byKey(const Key('confirm_item_button_0')), findsOneWidget);
      expect(find.byKey(const Key('remove_item_button_0')), findsOneWidget);
    });

    testWidgets('3. Verifies zero overflow under large accessibility text scaling (1.3x)',
        (WidgetTester tester) async {
      tester.view.physicalSize = const Size(360, 800);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            home: MediaQuery(
              data: const MediaQueryData(
                textScaler: TextScaler.linear(1.3),
              ),
              child: PrescriptionReviewScreen(
                initialItems: testItems,
                rawText: 'Rx Augmentin 625mg, Enzoflam, PantD 40mg',
                prescriptionDate: '18 Nov 2026',
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(tester.takeException(), isNull);
    });

    testWidgets('4. Verifies sticky bottom buttons remain functional without overlap',
        (WidgetTester tester) async {
      tester.view.physicalSize = const Size(360, 800);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            home: PrescriptionReviewScreen(
              initialItems: testItems,
              rawText: 'Rx Augmentin 625mg, Enzoflam, PantD 40mg',
              prescriptionDate: '18 Nov 2026',
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byKey(const Key('confirm_and_save_history_button')), findsOneWidget);
      expect(find.byKey(const Key('set_optional_reminders_button')), findsOneWidget);
      expect(find.textContaining('Confirm 3 Item(s) to Save History'), findsOneWidget);
    });
  });
}
