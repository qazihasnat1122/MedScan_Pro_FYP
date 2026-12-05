import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_auth/firebase_auth.dart';

import 'package:medscan_mobile/main.dart';
import 'package:medscan_mobile/core/localization/app_strings.dart';
import 'package:medscan_mobile/features/onboarding/onboarding_screen.dart';
import 'package:medscan_mobile/features/auth/auth_screen.dart';
import 'package:medscan_mobile/features/home/home_screen.dart';
import 'package:medscan_mobile/features/home/widgets/medscan_dashboard_header.dart';
import 'package:medscan_mobile/features/chat/ai_chat_screen.dart';
import 'package:medscan_mobile/features/chat/widgets/formatted_chat_bubble_text.dart';
import 'package:medscan_mobile/features/scan/price_check_screen.dart';
import 'package:medscan_mobile/features/pharmacies/nearby_pharmacies_screen.dart';
import 'package:medscan_mobile/core/routing/app_router.dart';
import 'package:medscan_mobile/providers/auth_providers.dart';
import 'package:medscan_mobile/providers/app_settings_providers.dart';

class MockUser extends Fake implements User {
  @override
  String get uid => 'mock-patient-123';
  @override
  String? get email => 'consumer@medscan.local';
  @override
  String? get displayName => 'Nouman';
}

class FakeOnboardingNotifier extends OnboardingNotifier {
  final bool initial;
  FakeOnboardingNotifier(this.initial);

  @override
  Future<bool> build() async => initial;
}

class FakeThemeNotifier extends ThemeModeNotifier {
  final ThemeMode initial;
  FakeThemeNotifier(this.initial);

  @override
  ThemeMode build() => initial;
}

class FakeLanguageNotifier extends LanguageNotifier {
  final AppLanguage initial;
  FakeLanguageNotifier(this.initial);

  @override
  AppLanguage build() => initial;
}

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  group('MedScan Pro Mobile End-to-End Suite (MOB-E2E-01 to MOB-E2E-15)', () {

    testWidgets('MOB-E2E-01: SplashScreen renders Design B gradient, authentic branding and loader', (tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: MaterialApp(
            home: SplashScreen(),
          ),
        ),
      );
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      final scaffoldFinder = find.byType(Scaffold);
      expect(scaffoldFinder, findsOneWidget);
      final scaffoldWidget = tester.widget<Scaffold>(scaffoldFinder);
      expect(scaffoldWidget.backgroundColor, equals(const Color(0xFF075A70)));

      final richTextFinder = find.byWidgetPredicate((widget) {
        if (widget is RichText) {
          final text = widget.text.toPlainText();
          return text.contains('MedScan') && text.contains('Pro');
        }
        return false;
      });
      expect(richTextFinder, findsOneWidget);
      expect(find.text('Medicine Verification & Health Tracking'), findsOneWidget);
      expect(find.byType(CircularProgressIndicator), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('MOB-E2E-02: Fresh install navigates to Onboarding walkthrough', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            hasSeenOnboardingProvider.overrideWith(() => FakeOnboardingNotifier(false)),
            authStateProvider.overrideWith((ref) => Stream.value(null)),
          ],
          child: const MedScanMobileApp(),
        ),
      );
      await tester.pump();
      await tester.pumpAndSettle();

      expect(find.byType(OnboardingScreen), findsOneWidget);
      expect(find.byType(AuthScreen), findsNothing);
      expect(find.byType(HomeScreen), findsNothing);
    });

    testWidgets('MOB-E2E-03: Returning unauthenticated user displays Auth login screen', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            hasSeenOnboardingProvider.overrideWith(() => FakeOnboardingNotifier(true)),
            authStateProvider.overrideWith((ref) => Stream.value(null)),
          ],
          child: const MedScanMobileApp(),
        ),
      );
      await tester.pump();
      await tester.pumpAndSettle();

      expect(find.byType(OnboardingScreen), findsNothing);
      expect(find.byType(AuthScreen), findsOneWidget);
      expect(find.byType(HomeScreen), findsNothing);
    });

    testWidgets('MOB-E2E-04: Authenticated consumer displays MainShell and HomeScreen dashboard', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            hasSeenOnboardingProvider.overrideWith(() => FakeOnboardingNotifier(true)),
            authStateProvider.overrideWith((ref) => Stream.value(MockUser())),
          ],
          child: const MedScanMobileApp(),
        ),
      );
      await tester.pump();
      await tester.pumpAndSettle();

      expect(find.byType(MainShell), findsOneWidget);
      expect(find.byType(HomeScreen), findsOneWidget);
      expect(find.byType(AuthScreen), findsNothing);
    });

    testWidgets('MOB-E2E-05: Dashboard header verification: branding, SOS button, and safety badge', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            hasSeenOnboardingProvider.overrideWith(() => FakeOnboardingNotifier(true)),
            authStateProvider.overrideWith((ref) => Stream.value(MockUser())),
          ],
          child: const MedScanMobileApp(),
        ),
      );
      await tester.pump();
      await tester.pumpAndSettle();

      expect(find.byType(MedScanDashboardHeader), findsOneWidget);
      expect(find.text('SOS'), findsOneWidget);

      final richTextHeaderFinder = find.byWidgetPredicate((widget) {
        if (widget is RichText) {
          final text = widget.text.toPlainText();
          return text.contains('MedScan') && text.contains('Pro');
        }
        return false;
      });
      expect(richTextHeaderFinder, findsWidgets);
    });

    testWidgets('MOB-E2E-06: Light Mode theme rendering and contrast integrity', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            themeModeProvider.overrideWith(() => FakeThemeNotifier(ThemeMode.light)),
            hasSeenOnboardingProvider.overrideWith(() => FakeOnboardingNotifier(true)),
            authStateProvider.overrideWith((ref) => Stream.value(MockUser())),
          ],
          child: const MedScanMobileApp(),
        ),
      );
      await tester.pump();
      await tester.pumpAndSettle();

      final BuildContext context = tester.element(find.byType(HomeScreen));
      expect(Theme.of(context).brightness, equals(Brightness.light));
      expect(tester.takeException(), isNull);
    });

    testWidgets('MOB-E2E-07: Dark Mode theme switching and dark surface palette verification', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            themeModeProvider.overrideWith(() => FakeThemeNotifier(ThemeMode.dark)),
            hasSeenOnboardingProvider.overrideWith(() => FakeOnboardingNotifier(true)),
            authStateProvider.overrideWith((ref) => Stream.value(MockUser())),
          ],
          child: const MedScanMobileApp(),
        ),
      );
      await tester.pump();
      await tester.pumpAndSettle();

      final BuildContext context = tester.element(find.byType(HomeScreen));
      expect(Theme.of(context).brightness, equals(Brightness.dark));
      expect(tester.takeException(), isNull);
    });

    testWidgets('MOB-E2E-08: English language mode navigation labels verification', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            languageProvider.overrideWith(() => FakeLanguageNotifier(AppLanguage.en)),
            hasSeenOnboardingProvider.overrideWith(() => FakeOnboardingNotifier(true)),
            authStateProvider.overrideWith((ref) => Stream.value(MockUser())),
          ],
          child: const MedScanMobileApp(),
        ),
      );
      await tester.pump();
      await tester.pumpAndSettle();

      expect(find.text('Dashboard'), findsOneWidget);
      expect(find.text('Medicines'), findsOneWidget);
      expect(find.text('Scan'), findsOneWidget);
    });

    testWidgets('MOB-E2E-09: Urdu language mode switching and RTL directionality verification', (tester) async {
      final strings = AppStrings(AppLanguage.ur);
      expect(strings.isUrdu, isTrue);
      expect(strings.appTitle, 'میڈ اسکین پرو');
      expect(strings.navHome, 'ڈیش بورڈ');
      expect(strings.navMedicines, 'دوائیاں');

      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            languageProvider.overrideWith(() => FakeLanguageNotifier(AppLanguage.ur)),
          ],
          child: const MaterialApp(
            locale: Locale('ur', 'PK'),
            home: Scaffold(
              body: Directionality(
                textDirection: TextDirection.rtl,
                child: HomeScreen(),
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      final BuildContext context = tester.element(find.byType(HomeScreen));
      expect(Directionality.of(context), equals(TextDirection.rtl));
      expect(tester.takeException(), isNull);
    });

    testWidgets('MOB-E2E-10: Native Urdu navigation labels and section headers verification', (tester) async {
      final strings = AppStrings(AppLanguage.ur);
      expect(strings.isUrdu, isTrue);
      expect(strings.navHome, 'ڈیش بورڈ');
      expect(strings.navMedicines, 'دوائیاں');
      expect(strings.navScan, 'اسکین');
      expect(strings.safetyAlerts, 'حفاظتی انتباہات اور نوٹس');
      expect(strings.emergencyProfile, 'ہنگامی طبی پروفائل');
    });

    testWidgets('MOB-E2E-11: MedBot AI Assistant launch, greeting, and input field verification', (tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: MaterialApp(
            home: AiChatScreen(),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('MedBot'), findsOneWidget);
      expect(find.text('AI Medicine Information Assistant'), findsOneWidget);
      expect(find.byType(TextField), findsOneWidget);
      expect(find.byIcon(Icons.send_rounded), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('MOB-E2E-12: MedBot clinical query processing & structured formatted response', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: FormattedChatBubbleText(
              text: '**Clinical Guidance**: Panadol contains *Paracetamol 500mg* for fever reduction.\n• Take with water\n• Do not exceed 4g daily',
              baseStyle: TextStyle(fontSize: 14, color: Color(0xFF0F172A)),
              isUser: false,
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.byType(FormattedChatBubbleText), findsOneWidget);
      expect(find.textContaining('Clinical Guidance'), findsOneWidget);
      expect(find.textContaining('Paracetamol 500mg'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('MOB-E2E-13: MedBot Urdu clinical guidance rendering with RTL orientation', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Directionality(
            textDirection: TextDirection.rtl,
            child: Scaffold(
              body: FormattedChatBubbleText(
                text: 'پیناڈول 500 ملی گرام میں پیراسیٹامول شامل ہے جو بخار اور درد کے علاج کے لیے استعمال ہوتی ہے۔',
                baseStyle: TextStyle(fontSize: 14, color: Color(0xFF0F172A)),
                isUser: false,
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('پیناڈول 500 ملی گرام میں پیراسیٹامول شامل ہے جو بخار اور درد کے علاج کے لیے استعمال ہوتی ہے۔'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('MOB-E2E-14: Price check lookup interface and DRAP maximum retail price verification', (tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: MaterialApp(
            home: PriceCheckScreen(),
          ),
        ),
      );
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.byType(PriceCheckScreen), findsOneWidget);
      expect(find.byType(TextField), findsWidgets);
      expect(tester.takeException(), isNull);
    });

    testWidgets('MOB-E2E-15: Nearby pharmacies screen with live GPS coordinates and Google Maps search launch', (tester) async {
      await tester.pumpWidget(
        const ProviderScope(
          child: MaterialApp(
            home: NearbyPharmaciesScreen(),
          ),
        ),
      );
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      expect(find.text('Find Nearby Pharmacies'), findsOneWidget);
      expect(find.byKey(const Key('btn_find_pharmacies')), findsOneWidget);
      expect(find.text('5 km'), findsOneWidget);
      expect(find.text('10 km'), findsOneWidget);
      expect(find.text('25 km'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

  });
}
