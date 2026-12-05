import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/features/medicines/my_medicines_screen.dart';
import 'package:medscan_mobile/features/safety/report_reaction_screen.dart';
import 'package:medscan_mobile/models/medicine_reaction_report_model.dart';
import 'package:medscan_mobile/models/user_medication_model.dart';
import 'package:medscan_mobile/providers/medication_providers.dart';
import 'package:medscan_mobile/providers/safety_providers.dart';
import 'package:medscan_mobile/services/notification_service.dart';

void main() {
  group('Targeted Mobile UI Polish Tests (360dp & 393dp Responsiveness)', () {
    testWidgets(
      '1. ReportReactionScreen: Layout renders on 360dp and 393dp without right-side RenderFlex overflow',
      (tester) async {
        for (final width in [360.0, 393.0]) {
          tester.view.physicalSize = Size(width, 800);
          tester.view.devicePixelRatio = 1.0;
          addTearDown(() => tester.view.resetPhysicalSize());

          await tester.pumpWidget(
            ProviderScope(
              overrides: [
                userReactionReportsProvider.overrideWith(
                  (ref) => Stream<List<MedicineReactionReportModel>>.value([]),
                ),
              ],
              child: const MaterialApp(
                home: Scaffold(
                  body: ReportReactionScreen(
                    prefilledMedicineName: 'Amoxicillin 500mg',
                  ),
                ),
              ),
            ),
          );

          await tester.pumpAndSettle();

          // Verify no RenderFlex overflow error occurred
          expect(tester.takeException(), isNull);

          // Verify Onset Timing and Severity fields exist
          expect(find.text('Onset Timing'), findsOneWidget);
          expect(find.text('Severity'), findsOneWidget);
          expect(find.text('Suspected Reaction *'), findsOneWidget);
          expect(find.text('Supporting Photos (Optional)'), findsOneWidget);

          // Verify Dropdowns rendered properly
          final dropdowns = find.byType(DropdownButtonFormField<String>);
          expect(dropdowns, findsNWidgets(3));
        }
      },
    );

    testWidgets(
      '2. MyMedicinesScreen: Clinical alerts display prominently, generic notices are in Safety Scope section',
      (tester) async {
        for (final width in [360.0, 393.0]) {
          tester.view.physicalSize = Size(width, 800);
          tester.view.devicePixelRatio = 1.0;
          addTearDown(() => tester.view.resetPhysicalSize());

          final sampleMeds = [
            UserMedicationModel(
              id: 'med_1',
              userId: 'u123',
              name: 'Panadol Extra Strength 500mg Tablets',
              form: 'Tablet',
              strength: '500mg',
              dosage: '1 Tablet',
              frequency: 'Twice daily',
              mealInstruction: 'Take 30 minutes before meal with full glass of water',
              reminderTimes: ['08:00 AM', '08:00 PM'],
              createdAt: DateTime.now(),
            ),
            UserMedicationModel(
              id: 'med_2',
              userId: 'u123',
              name: 'Calpol Suspension Infant Drops 100ml',
              form: 'Syrup',
              strength: '120mg/5ml',
              dosage: '5ml',
              frequency: 'Three times daily',
              mealInstruction: 'After food',
              reminderTimes: ['09:00 AM', '02:00 PM', '09:00 PM'],
              createdAt: DateTime.now(),
            ),
          ];

          await tester.pumpWidget(
            ProviderScope(
              overrides: [
                myMedicationsProvider.overrideWith(
                  (ref) => Stream<List<UserMedicationModel>>.value(sampleMeds),
                ),
                notificationServiceProvider.overrideWithValue(
                  NotificationService.testable(
                    permissionRequester: () async => true,
                    scheduleOverride: (id, t, b, s) async => true,
                  ),
                ),
              ],
              child: const MaterialApp(
                home: Scaffold(
                  body: MyMedicinesScreen(),
                ),
              ),
            ),
          );

          await tester.pumpAndSettle();

          // Ensure zero overflow on screen
          expect(tester.takeException(), isNull);

          // 1. Meaningful clinical alert (Duplicate Paracetamol salt) is displayed prominently
          expect(find.byIcon(Icons.warning_amber_rounded), findsWidgets);
          expect(
            find.textContaining('Duplicate Active Salt Alert'),
            findsOneWidget,
          );

          // 2. Generic explanatory notices are consolidated in the Safety Scope section
          expect(find.text('Medicine Safety & Screening Scope'), findsOneWidget);
          expect(find.text('Open Drug Interaction Checker'), findsOneWidget);

          // 3. Medicine names and schedules are visible
          expect(find.text('Panadol Extra Strength 500mg Tablets'), findsOneWidget);
          expect(find.text('Calpol Suspension Infant Drops 100ml'), findsOneWidget);
          expect(find.text('08:00 AM'), findsOneWidget);
        }
      },
    );

    testWidgets(
      '3. Medicine Reminder Schedule: Reminders sheet renders on 360dp without overflow and controls are accessible',
      (tester) async {
        tester.view.physicalSize = const Size(360, 800);
        tester.view.devicePixelRatio = 1.0;
        addTearDown(() => tester.view.resetPhysicalSize());

        final sampleMed = UserMedicationModel(
          id: 'med_long',
          userId: 'u123',
          name: 'Amoxicillin and Clavulanate Potassium 625mg Extended Release',
          form: 'Tablet',
          strength: '625mg',
          dosage: '1 Tablet (with full glass of water)',
          frequency: 'Twice daily',
          mealInstruction: 'Take with food to prevent gastrointestinal upset',
          reminderTimes: ['08:00 AM', '08:00 PM'],
          createdAt: DateTime.now(),
        );

        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              myMedicationsProvider.overrideWith(
                (ref) => Stream<List<UserMedicationModel>>.value([sampleMed]),
              ),
              notificationServiceProvider.overrideWithValue(
                NotificationService.testable(
                  permissionRequester: () async => true,
                  scheduleOverride: (id, t, b, s) async => true,
                ),
              ),
            ],
            child: const MaterialApp(
              home: Scaffold(
                body: MyMedicinesScreen(),
              ),
            ),
          ),
        );

        await tester.pumpAndSettle();

        // Tap the edit reminders button on the card
        final editButton = find.byIcon(Icons.alarm_on_rounded).first;
        expect(editButton, findsOneWidget);
        await tester.tap(editButton);
        await tester.pumpAndSettle();

        // Verify bottom sheet opened without overflow
        expect(tester.takeException(), isNull);

        // Verify dose times and controls are all accessible
        expect(find.text('08:00 AM'), findsWidgets);
        expect(find.text('08:00 PM'), findsWidgets);
        expect(find.byIcon(Icons.edit_outlined), findsNWidgets(2));
        expect(find.byIcon(Icons.delete_outline), findsNWidgets(2));
        expect(find.byIcon(Icons.alarm_add_rounded), findsOneWidget);
      },
    );
  });
}
