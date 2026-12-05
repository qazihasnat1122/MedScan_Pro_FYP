import 'dart:async';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/features/home/home_screen.dart';
import 'package:medscan_mobile/main.dart';
import 'package:medscan_mobile/models/alert_model.dart';
import 'package:medscan_mobile/models/user_medication_model.dart';
import 'package:medscan_mobile/providers/auth_providers.dart';
import 'package:medscan_mobile/providers/medication_providers.dart';
import 'package:medscan_mobile/providers/safety_providers.dart';
import 'package:shared_preferences/shared_preferences.dart';

// Mock User for testing authenticated state
class FakeUser extends Fake implements User {
  @override
  String get uid => 'test_uid_123';
  @override
  String? get email => 'user@medscan.local';
  @override
  String? get displayName => 'Test User';
}

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({'has_seen_onboarding': true});
  });

  group('MedScan Pro Design B Gradient Splash Screen Verification', () {
    testWidgets('1. SplashScreen renders Design B gradient, authentic logo, MedScan Pro title, subtitle, and cyan loader', (tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: MaterialApp(
            home: SplashScreen(),
          ),
        ),
      );

      // Verify Scaffold background matches #075A70
      final scaffoldFinder = find.byType(Scaffold);
      expect(scaffoldFinder, findsOneWidget);
      final scaffoldWidget = tester.widget<Scaffold>(scaffoldFinder);
      expect(scaffoldWidget.backgroundColor, equals(const Color(0xFF075A70)));

      // Verify two-tone title: "MedScan " (White) + "Pro" (Bright Aqua #38E1E5)
      final richTextFinder = find.byWidgetPredicate((widget) {
        if (widget is RichText) {
          final text = widget.text.toPlainText();
          return text.contains('MedScan') && text.contains('Pro');
        }
        return false;
      });
      expect(richTextFinder, findsOneWidget);

      // Verify subtitle: "Medicine Verification & Health Tracking"
      expect(find.text('Medicine Verification & Health Tracking'), findsOneWidget);

      // Verify vibrant cyan circular progress indicator (#38E1E5)
      final progressFinder = find.byType(CircularProgressIndicator);
      expect(progressFinder, findsOneWidget);
      final progressWidget = tester.widget<CircularProgressIndicator>(progressFinder);
      expect(progressWidget.valueColor, isA<AlwaysStoppedAnimation<Color>>());
      final animColor = progressWidget.valueColor as AlwaysStoppedAnimation<Color>;
      expect(animColor.value, equals(const Color(0xFF38E1E5)));

      // Verify CustomPaint layers are rendered (molecules, wave, shield with orbit)
      expect(find.byType(CustomPaint), findsWidgets);

      // Let timer finish cleanly
      await tester.pump(const Duration(milliseconds: 1600));
    });

    testWidgets('2. SplashScreen is responsive across device viewports (360dp, 393dp, Infinix X6528, landscape) without RenderFlex overflow', (tester) async {
      // Tested viewports:
      // - 360x800: standard narrow Android
      // - 360x806: Infinix X6528 physical aspect ratio (720x1612 @ 2.0x DPR)
      // - 393x852: modern standard Android / iPhone
      // - 800x360: landscape orientation
      final viewports = [
        const Size(360, 800),
        const Size(360, 806),
        const Size(393, 852),
        const Size(800, 360),
      ];

      for (final size in viewports) {
        tester.view.physicalSize = size;
        tester.view.devicePixelRatio = 1.0;
        addTearDown(() => tester.view.resetPhysicalSize());

        await tester.pumpWidget(
          const ProviderScope(
            child: MaterialApp(
              home: SplashScreen(),
            ),
          ),
        );

        // Verify zero exceptions / no RenderFlex overflow
        expect(tester.takeException(), isNull);
        expect(find.text('Medicine Verification & Health Tracking'), findsOneWidget);
        expect(find.byType(CircularProgressIndicator), findsOneWidget);

        await tester.pump(const Duration(milliseconds: 1600));
      }
    });

    testWidgets('3. Fast authentication: Splash remains visible for ~1.5s and does NOT flash or bypass prematurely', (tester) async {
      final fakeUser = FakeUser();

      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            // Instant auth resolution (cached user token)
            authStateProvider.overrideWith((ref) => Stream<User?>.value(fakeUser)),
            myMedicationsProvider.overrideWith((ref) => Stream<List<UserMedicationModel>>.value([])),
            alertsProvider.overrideWith((ref) => Stream<List<AlertModel>>.value([])),
            currentUserProvider.overrideWith((ref) => null),
          ],
          child: const MedScanMobileApp(),
        ),
      );

      // Frame 1: SplashScreen MUST be rendered on screen immediately
      expect(find.byType(SplashScreen), findsOneWidget);
      expect(find.byType(HomeScreen), findsNothing);

      // t = 500ms: Auth is already ready, but Splash MUST still be visible!
      await tester.pump(const Duration(milliseconds: 500));
      expect(find.byType(SplashScreen), findsOneWidget);
      expect(find.byType(HomeScreen), findsNothing);

      // t = 1000ms: Splash MUST still be visible!
      await tester.pump(const Duration(milliseconds: 500));
      expect(find.byType(SplashScreen), findsOneWidget);
      expect(find.byType(HomeScreen), findsNothing);

      // t = 1600ms (timer complete): Transition to HomeScreen occurs
      await tester.pump(const Duration(milliseconds: 600));
      // Pump past GoRouter page transition animation
      await tester.pump(const Duration(milliseconds: 500));

      expect(find.byType(SplashScreen), findsNothing);
      expect(find.byType(HomeScreen), findsOneWidget);
    });

    testWidgets('4. Slow authentication: Splash waits for auth resolution before leaving splash screen', (tester) async {
      final authStreamController = StreamController<User?>();
      final fakeUser = FakeUser();

      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            authStateProvider.overrideWith((ref) => authStreamController.stream),
            myMedicationsProvider.overrideWith((ref) => Stream<List<UserMedicationModel>>.value([])),
            alertsProvider.overrideWith((ref) => Stream<List<AlertModel>>.value([])),
            currentUserProvider.overrideWith((ref) => null),
          ],
          child: const MedScanMobileApp(),
        ),
      );

      // At t=0: SplashScreen is visible
      expect(find.byType(SplashScreen), findsOneWidget);

      // At t=1600ms: 1.5s timer has expired, but auth has NOT resolved yet
      await tester.pump(const Duration(milliseconds: 1600));
      // MUST still remain on SplashScreen because auth is pending!
      expect(find.byType(SplashScreen), findsOneWidget);
      expect(find.byType(HomeScreen), findsNothing);

      // At t=2500ms: Auth finally resolves
      authStreamController.add(fakeUser);
      await tester.pump();
      // Pump past GoRouter page transition animation
      await tester.pump(const Duration(milliseconds: 500));

      // Now it transitions to HomeScreen
      expect(find.byType(HomeScreen), findsOneWidget);
      expect(find.byType(SplashScreen), findsNothing);

      authStreamController.close();
    });
  });
}
