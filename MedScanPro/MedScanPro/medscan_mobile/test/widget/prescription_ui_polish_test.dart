import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/features/prescriptions/prescription_upload_screen.dart';
import 'package:medscan_mobile/models/prescription_model.dart';
import 'package:medscan_mobile/providers/auth_providers.dart';
import 'package:medscan_mobile/providers/medication_providers.dart';
import 'package:firebase_auth/firebase_auth.dart';

class _FakeUser implements User {
  @override
  final String uid;

  _FakeUser(this.uid);

  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);
}

class _TestMedicationRepository implements MedicationRepository {
  final List<PrescriptionModel> prescriptions = [];
  bool deleteCalled = false;

  @override
  Future<bool> addPrescription(PrescriptionModel p) async {
    prescriptions.add(p);
    return true;
  }

  @override
  Future<void> deletePrescription(
    PrescriptionModel p, {
    required String currentUserId,
    dynamic storageService,
  }) async {
    deleteCalled = true;
    prescriptions.removeWhere((item) => item.id == p.id);
  }

  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);
}

void main() {
  group('Prescription Module UI Polish & Safety Tests (Step 133)', () {
    late _TestMedicationRepository fakeRepo;
    late List<PrescriptionModel> samplePrescriptions;

    setUp(() {
      fakeRepo = _TestMedicationRepository();
      samplePrescriptions = [
        PrescriptionModel(
          id: 'rx_test_1',
          userId: 'user_infinix_1',
          imagePath: 'https://storage.medscan.test/prescriptions/rx_test_1.jpg',
          extractedMedicines: [
            'Amoxicillin (Augmentin) 625mg • Twice daily • 5 days',
          ],
          structuredMedicines: [
            {
              'medicine_name': 'Amoxicillin',
              'brand': 'Augmentin',
              'strength': '625mg',
              'dosage_instructions': '1 tablet orally',
              'frequency': 'Twice daily',
              'duration': '5 days',
              'duration_days': 5,
              'timing': 'After meals',
              'special_instructions': 'Complete the full antibiotic course',
              'is_confirmed': true,
            },
          ],
          prescriptionDate: '16 Nov 2026',
          mimeType: 'image/jpeg',
          isConfirmedByUser: true,
          uploadedAt: DateTime(2026, 11, 16),
        ),
        PrescriptionModel(
          id: 'rx_test_2',
          userId: 'user_infinix_1',
          imagePath: 'https://storage.medscan.test/prescriptions/rx_test_2.pdf',
          extractedMedicines: [
            'Calpol',
          ],
          structuredMedicines: [
            {
              'medicine_name': 'Calpol',
              'brand': '',
              'strength': '',
              'dosage_instructions': '',
              'frequency': '',
              'duration': '',
              'duration_days': 0,
              'is_confirmed': true,
            },
          ],
          prescriptionDate: '',
          mimeType: 'application/pdf',
          isConfirmedByUser: true,
          uploadedAt: DateTime(2026, 11, 15),
        ),
      ];
      fakeRepo.prescriptions.addAll(samplePrescriptions);
    });

    Widget createTestWidget() {
      return ProviderScope(
        overrides: [
          authStateProvider.overrideWith((ref) => Stream.value(_FakeUser('user_infinix_1'))),
          medicationRepositoryProvider.overrideWithValue(fakeRepo),
          userPrescriptionsProvider.overrideWith(
            (ref) => Stream.value(fakeRepo.prescriptions),
          ),
        ],
        child: const MaterialApp(
          home: PrescriptionUploadScreen(),
        ),
      );
    }

    testWidgets(
      'Test 1: Saved Prescriptions list renders on narrow 360dp Infinix screen with ZERO layout overflow',
      (tester) async {
        // Physical Infinix Hot / Smart screen width: 360 x 800 dp
        tester.view.physicalSize = const Size(360 * 2.0, 800 * 2.0);
        tester.view.devicePixelRatio = 2.0;
        addTearDown(() {
          tester.view.resetPhysicalSize();
          tester.view.resetDevicePixelRatio();
        });

        await tester.pumpWidget(createTestWidget());
        await tester.pumpAndSettle();

        // Must not throw any RenderFlex overflow exceptions
        expect(tester.takeException(), isNull);

        // Header must show correct count
        expect(find.text('Saved Prescriptions'), findsOneWidget);
        expect(find.text('2 Stored'), findsOneWidget);

        // Both cards should be visible
        expect(find.text('Prescription Photo'), findsOneWidget);
        expect(find.text('PDF Prescription'), findsOneWidget);

        // Dates should render cleanly
        expect(find.text('• 16 Nov 2026'), findsOneWidget);
      },
    );

    testWidgets(
      'Test 2: Prescription details sheet displays clean "View Original Prescription" action button instead of raw encoded file path',
      (tester) async {
        tester.view.physicalSize = const Size(360 * 2.0, 800 * 2.0);
        tester.view.devicePixelRatio = 2.0;
        addTearDown(() {
          tester.view.resetPhysicalSize();
          tester.view.resetDevicePixelRatio();
        });

        await tester.pumpWidget(createTestWidget());
        await tester.pumpAndSettle();

        // Scroll to saved prescriptions section
        final viewButton = find.byTooltip('View Prescription Details').first;
        await tester.scrollUntilVisible(viewButton, 200);
        await tester.pumpAndSettle();

        // Tap on first prescription card to open details sheet
        await tester.tap(viewButton);
        await tester.pumpAndSettle();

        expect(tester.takeException(), isNull);
        expect(find.text('Prescription Details'), findsOneWidget);

        // Action button must have dedicated Key and clean title
        final actionFinder =
            find.byKey(const Key('view_original_prescription_action'));
        await tester.scrollUntilVisible(
          actionFinder,
          100,
          scrollable: find.byType(Scrollable).last,
        );
        await tester.pumpAndSettle();

        expect(actionFinder, findsOneWidget);
        expect(find.text('View Original Prescription'), findsOneWidget);
        expect(find.text('Original Scanned Image'), findsOneWidget);

        // Must NOT display raw path as a title
        expect(find.text('rx_test_1.jpg'), findsNothing);
      },
    );

    testWidgets(
      'Test 3: Confirmed medicine details display Strength, Dosage, Frequency, Duration or Unknown safely without inventing clinical data',
      (tester) async {
        tester.view.physicalSize = const Size(360 * 2.0, 800 * 2.0);
        tester.view.devicePixelRatio = 2.0;
        addTearDown(() {
          tester.view.resetPhysicalSize();
          tester.view.resetDevicePixelRatio();
        });

        await tester.pumpWidget(createTestWidget());
        await tester.pumpAndSettle();

        // Scroll and open details for Prescription 1 (Amoxicillin)
        final viewButton1 = find.byTooltip('View Prescription Details').first;
        await tester.scrollUntilVisible(viewButton1, 200);
        await tester.pumpAndSettle();
        await tester.tap(viewButton1);
        await tester.pumpAndSettle();

        // Should display medicine name and brand
        expect(find.text('Amoxicillin (Augmentin)'), findsOneWidget);
        expect(find.text('625mg'), findsWidgets);
        expect(find.text('1 tablet orally'), findsOneWidget);
        expect(find.text('Twice daily'), findsOneWidget);
        expect(find.text('5 days'), findsOneWidget);
        expect(find.text('After meals'), findsOneWidget);
        expect(find.text('Complete the full antibiotic course'), findsOneWidget);

        // Close details sheet
        await tester.tap(find.byIcon(Icons.close));
        await tester.pumpAndSettle();

        // Open details for Prescription 2 (Calpol with missing/empty clinical fields)
        final viewButton2 = find.byTooltip('View Prescription Details').last;
        await tester.scrollUntilVisible(viewButton2, 200);
        await tester.pumpAndSettle();
        await tester.tap(viewButton2);
        await tester.pumpAndSettle();

        // Should display Calpol
        expect(find.text('Calpol'), findsWidgets);

        // Empty clinical fields must be explicitly preserved as Unknown, NEVER invented
        expect(find.text('Unknown'), findsWidgets);
        expect(find.textContaining('invented'), findsNothing);
      },
    );

    testWidgets(
      'Test 4: Tapping "View Original Prescription" opens attachment viewer dialog securely',
      (tester) async {
        tester.view.physicalSize = const Size(360 * 2.0, 800 * 2.0);
        tester.view.devicePixelRatio = 2.0;
        addTearDown(() {
          tester.view.resetPhysicalSize();
          tester.view.resetDevicePixelRatio();
        });

        await tester.pumpWidget(createTestWidget());
        await tester.pumpAndSettle();

        // Scroll and open details for first prescription
        final viewBtn = find.byTooltip('View Prescription Details').first;
        await tester.scrollUntilVisible(viewBtn, 200);
        await tester.pumpAndSettle();
        await tester.tap(viewBtn);
        await tester.pumpAndSettle();

        // Tap on "View Original Prescription" action button
        final actionButton = find.byKey(
          const Key('view_original_prescription_action'),
        );
        await tester.scrollUntilVisible(
          actionButton,
          100,
          scrollable: find.byType(Scrollable).last,
        );
        await tester.pumpAndSettle();
        expect(actionButton, findsOneWidget);
        await tester.tap(actionButton);
        await tester.pumpAndSettle();

        // Dialog should open
        expect(tester.takeException(), isNull);
        expect(find.text('Prescription Image'), findsOneWidget);
        expect(find.byType(InteractiveViewer), findsOneWidget);

        // Close attachment dialog
        await tester.tap(find.byIcon(Icons.close).last);
        await tester.pumpAndSettle();
      },
    );

    testWidgets(
      'Test 5: Deleting prescription prompts confirmation and triggers repository delete',
      (tester) async {
        tester.view.physicalSize = const Size(360 * 2.0, 800 * 2.0);
        tester.view.devicePixelRatio = 2.0;
        addTearDown(() {
          tester.view.resetPhysicalSize();
          tester.view.resetDevicePixelRatio();
        });

        await tester.pumpWidget(createTestWidget());
        await tester.pumpAndSettle();

        // Scroll and tap delete icon on first prescription
        final deleteButton = find.byTooltip('Delete Prescription').first;
        await tester.scrollUntilVisible(deleteButton, 200);
        await tester.pumpAndSettle();
        await tester.tap(deleteButton);
        await tester.pumpAndSettle();

        // Confirmation dialog appears
        expect(find.text('Delete Prescription?'), findsOneWidget);
        expect(find.text('Delete'), findsOneWidget);
        expect(find.text('Cancel'), findsOneWidget);

        // Tap confirm delete
        await tester.tap(find.text('Delete'));
        await tester.pumpAndSettle();

        expect(fakeRepo.deleteCalled, isTrue);
      },
    );
  });
}
