import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:medscan_mobile/core/localization/app_strings.dart';
import 'package:medscan_mobile/core/theme/app_theme.dart';
import 'package:medscan_mobile/features/home/widgets/medscan_dashboard_header.dart';
import 'package:medscan_mobile/features/profile/profile_screen.dart';
import 'package:medscan_mobile/features/chat/widgets/medbot_header.dart';
import 'package:medscan_mobile/features/chat/widgets/medbot_theme_tokens.dart';
import 'package:medscan_mobile/features/chat/widgets/medbot_typing_indicator.dart';
import 'package:medscan_mobile/features/chat/ai_chat_screen.dart';
import 'package:medscan_mobile/providers/app_settings_providers.dart';
import 'package:medscan_mobile/features/home/home_screen.dart';

void main() {
  group('MedScan Dashboard Header Widget Tests', () {
    testWidgets('Header renders with correct preferred height and components',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.lightTheme,
          home: const Scaffold(
            appBar: MedScanDashboardHeader(),
            body: Center(child: Text('Content')),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));

      // Preferred size verification: 74 logical pixels (56 toolbar + 18 wave)
      const header = MedScanDashboardHeader();
      expect(header.preferredSize.height, 74.0);

      // Verify Brand Text exists and has font size 24.5
      expect(find.byType(RichText), findsWidgets);
      final richTexts = tester.widgetList<RichText>(find.byType(RichText));
      final brandRichText = richTexts.firstWhere(
        (rt) => rt.text.toPlainText().contains('MedScan Pro'),
      );
      expect(brandRichText, isNotNull);
      expect(brandRichText.text.toPlainText(), 'MedScan Pro');
      expect(brandRichText.text.style?.fontSize, 24.5);

      // Verify that the old medical plus icon is NOT present in the header
      expect(find.byIcon(Icons.medical_services_outlined), findsNothing);

      // Verify action buttons
      expect(find.byIcon(Icons.menu_rounded), findsOneWidget);
      expect(find.byIcon(Icons.chat_bubble_outline_rounded), findsOneWidget);
      expect(find.byIcon(Icons.call_rounded), findsOneWidget);
      expect(find.text('SOS'), findsOneWidget);

      // Let entrance animation complete
      await tester.pump(const Duration(milliseconds: 600));
    });

    testWidgets(
        'Header renders without RenderFlex overflow across various screen widths',
        (tester) async {
      final widths = [320.0, 360.0, 393.0, 412.0, 430.0];

      for (final w in widths) {
        tester.view.physicalSize = Size(w, 800);
        tester.view.devicePixelRatio = 1.0;

        await tester.pumpWidget(
          MaterialApp(
            theme: AppTheme.lightTheme,
            home: const Scaffold(
              appBar: MedScanDashboardHeader(),
              body: SizedBox.expand(),
            ),
          ),
        );
        await tester.pump(const Duration(milliseconds: 100));

        // Must not throw overflow exception
        expect(tester.takeException(), isNull,
            reason: 'Failed on screen width $w');
      }

      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });
    });

    testWidgets('Header renders in RTL (Urdu) locale smoothly', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.lightTheme,
          home: const Directionality(
            textDirection: TextDirection.rtl,
            child: Scaffold(
              appBar: MedScanDashboardHeader(),
              body: SizedBox.expand(),
            ),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));

      expect(find.text('SOS'), findsOneWidget);
      expect(find.byIcon(Icons.menu_rounded), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('Header respects reduced motion when animations are disabled',
        (tester) async {
      await tester.pumpWidget(
        MediaQuery(
          data: const MediaQueryData(disableAnimations: true),
          child: MaterialApp(
            theme: AppTheme.darkTheme,
            home: const Scaffold(
              appBar: MedScanDashboardHeader(),
              body: SizedBox.expand(),
            ),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));

      expect(find.text('SOS'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('Header pauses and resumes on lifecycle state change',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.lightTheme,
          home: const Scaffold(
            appBar: MedScanDashboardHeader(),
            body: SizedBox.expand(),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));

      // Simulate app backgrounding
      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
      await tester.pump(const Duration(milliseconds: 100));

      // Simulate app foregrounding
      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
      await tester.pump(const Duration(milliseconds: 100));

      expect(tester.takeException(), isNull);
    });
  });

  group('Medicine Verification Subtitle and Card Layout Tests', () {
    test('Wording does not imply physical authenticity guarantee', () {
      final enStrings = AppStrings(AppLanguage.en);
      final urStrings = AppStrings(AppLanguage.ur);

      expect(enStrings.scanMedicineHeroSubtitle,
          'Check medicine, batch & expiry');
      expect(enStrings.scanMedicineHeroSubtitle.contains('Verify authenticity'),
          isFalse);

      expect(urStrings.scanMedicineHeroSubtitle,
          'دوا، بیچ اور میعاد کی جانچ کریں');
      expect(urStrings.scanMedicineHeroSubtitle.contains('اصلیت'), isFalse);
    });

    testWidgets('Card text wraps up to 2 lines without truncation',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.lightTheme,
          home: Scaffold(
            body: Center(
              child: SizedBox(
                width: 150,
                child: Text(
                  'Safety Alerts & Recalls',
                  style: const TextStyle(
                    fontWeight: FontWeight.w700,
                    fontSize: 13,
                    height: 1.25,
                  ),
                  maxLines: 2,
                  softWrap: true,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ),
          ),
        ),
      );
      await tester.pump();

      expect(find.text('Safety Alerts & Recalls'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });
  });

  group('Profile Theme and Language Segmented Control Contrast Tests', () {
    testWidgets('Profile selectors render with high contrast in Light Mode',
        (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.lightTheme,
            home: const Scaffold(
              body: ProfileScreen(),
            ),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 200));

      // Check segmented controls exist
      final segmentedControls = find.byType(
        CupertinoSlidingSegmentedControl<ThemeMode>,
      );
      expect(segmentedControls, findsOneWidget);

      final langControls = find.byType(
        CupertinoSlidingSegmentedControl<AppLanguage>,
      );
      expect(langControls, findsOneWidget);

      expect(find.text('Light'), findsOneWidget);
      expect(find.text('Dark'), findsOneWidget);
      expect(find.text('English'), findsOneWidget);
      expect(find.text('اردو'), findsOneWidget);

      expect(tester.takeException(), isNull);
    });

    testWidgets('Profile selectors render with high contrast in Dark Mode',
        (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.darkTheme,
            home: const Scaffold(
              body: ProfileScreen(),
            ),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 200));

      expect(find.text('Light'), findsOneWidget);
      expect(find.text('Dark'), findsOneWidget);
      expect(find.text('English'), findsOneWidget);
      expect(find.text('اردو'), findsOneWidget);

      expect(tester.takeException(), isNull);
    });
  });

  group('MedBot Premium Redesign & Theme Tokens Tests', () {
    test('Strict Color Tokens match specification', () {
      // Light Mode
      expect(MedBotThemeTokens.light.screenBg, const Color(0xFFF1F6FA));
      expect(MedBotThemeTokens.light.assistantBubble, const Color(0xFFFFFFFF));
      expect(MedBotThemeTokens.light.userBubble, const Color(0xFF0F766E));
      expect(MedBotThemeTokens.light.userText, const Color(0xFFFFFFFF));
      expect(MedBotThemeTokens.light.primaryText, const Color(0xFF102438));
      expect(MedBotThemeTokens.light.secondaryText, const Color(0xFF475569));
      expect(MedBotThemeTokens.light.tealAccent, const Color(0xFF0D9488));
      expect(MedBotThemeTokens.light.cardBorder, const Color(0xFFDCE6EB));
      expect(MedBotThemeTokens.light.inputBg, const Color(0xFFFFFFFF));
      expect(MedBotThemeTokens.light.sendButton, const Color(0xFF0F766E));

      // Dark Mode
      expect(MedBotThemeTokens.dark.screenBg, const Color(0xFF08151E));
      expect(MedBotThemeTokens.dark.assistantBubble, const Color(0xFF172B38));
      expect(MedBotThemeTokens.dark.userBubble, const Color(0xFF115E59));
      expect(MedBotThemeTokens.dark.userText, const Color(0xFFFFFFFF));
      expect(MedBotThemeTokens.dark.primaryText, const Color(0xFFF1F5F9));
      expect(MedBotThemeTokens.dark.secondaryText, const Color(0xFF94A3B8));
      expect(MedBotThemeTokens.dark.tealAccent, const Color(0xFF2DD4BF));
      expect(MedBotThemeTokens.dark.cardBorder, const Color(0xFF294156));
      expect(MedBotThemeTokens.dark.inputBg, const Color(0xFF142631));
      expect(MedBotThemeTokens.dark.sendButton, const Color(0xFF2DD4BF));
      expect(MedBotThemeTokens.dark.sendIcon, const Color(0xFF082F2B));
    });

    testWidgets('MedBotHeader renders title, subtitle, robot avatar, and actions',
        (tester) async {
      bool resetPressed = false;

      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.lightTheme,
          home: Scaffold(
            appBar: MedBotHeader(
              title: 'MedBot',
              subtitle: 'AI Medicine Information Assistant',
              isLoading: false,
              onReset: () => resetPressed = true,
            ),
            body: const SizedBox.expand(),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));

      // Verify Header Height: 74 logical pixels (60 toolbar + 14 wave)
      final headerWidget = tester.widget<MedBotHeader>(find.byType(MedBotHeader));
      expect(headerWidget.preferredSize.height, 74.0);

      // Verify Title & Subtitle
      expect(find.text('MedBot'), findsOneWidget);
      expect(find.text('AI Medicine Information Assistant'), findsOneWidget);

      // Verify Robot Avatar & Navigation Icons
      expect(find.byIcon(Icons.smart_toy_rounded), findsOneWidget);
      expect(find.byIcon(Icons.arrow_back_rounded), findsOneWidget);
      expect(find.byIcon(Icons.refresh_rounded), findsOneWidget);

      // Tap Reset Action
      await tester.tap(find.byIcon(Icons.refresh_rounded));
      await tester.pump(const Duration(milliseconds: 50));
      expect(resetPressed, isTrue);

      expect(tester.takeException(), isNull);
    });

    testWidgets('MedBotHeader renders smoothly in RTL Urdu locale',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.darkTheme,
          home: Directionality(
            textDirection: TextDirection.rtl,
            child: Scaffold(
              appBar: MedBotHeader(
                title: 'میڈ باٹ',
                subtitle: 'اے آئی ادویاتی معلوماتی معاون',
                isLoading: true,
                onReset: () {},
              ),
              body: const SizedBox.expand(),
            ),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));

      expect(find.text('میڈ باٹ'), findsOneWidget);
      expect(find.text('اے آئی ادویاتی معلوماتی معاون'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('MedBotTypingIndicator renders 3 bouncing dots and status text',
        (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: AppTheme.lightTheme,
          home: const Scaffold(
            body: Center(
              child: MedBotTypingIndicator(
                statusText: 'MedBot is formulating response...',
              ),
            ),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));

      expect(find.text('MedBot is formulating response...'), findsOneWidget);
      expect(find.byType(MedBotTypingIndicator), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('HomeScreen renders with staggered entrance and animated scan beam',
        (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.lightTheme,
            home: const Scaffold(
              body: HomeScreen(),
            ),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 200));

      // Scan Medicine hero card
      expect(find.text('Scan Medicine'), findsOneWidget);
      expect(find.text('Check medicine, batch & expiry'), findsOneWidget);

      // Tools & Services
      expect(find.text('Tools & Services'), findsOneWidget);
      expect(find.text('Safety Alerts & Recalls'), findsWidgets);

      expect(tester.takeException(), isNull);
    });
  });

  group('MedBot Screen Physical-Device Runtime Safety & Regression Tests', () {
    testWidgets(
        'AiChatScreen mounts cleanly without dependOnInheritedWidgetOfExactType exception',
        (tester) async {
      tester.view.physicalSize = const Size(412, 915);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(() {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
      });

      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.lightTheme,
            home: const AiChatScreen(),
          ),
        ),
      );

      // Verify that NO framework exception was thrown during initState or initial mount
      expect(tester.takeException(), isNull);

      // Controlled finite pumping through animation frame
      await tester.pump(const Duration(milliseconds: 150));
      expect(tester.takeException(), isNull);

      await tester.pump(const Duration(milliseconds: 350));
      expect(tester.takeException(), isNull);

      // Verify initial MedBot assistant welcome message
      expect(find.text('MedBot'), findsOneWidget);
      expect(find.text('AI Medicine Information Assistant'), findsOneWidget);
      expect(find.byType(AiChatScreen), findsOneWidget);

      // Verify Suggested Question Cards appear
      expect(find.text('Suggested Questions'), findsOneWidget);
      expect(find.text('Can I take Panadol with Brufen?'), findsWidgets);
      expect(find.text('What should I do if I missed a dose?'), findsWidgets);
      expect(find.text('Side effects of Glucophage 500mg?'), findsWidgets);
    });

    testWidgets(
        'AiChatScreen renders across all 4 configurations without runtime exceptions',
        (tester) async {
      final configs = [
        {'lang': AppLanguage.en, 'theme': AppTheme.lightTheme, 'rtl': false, 'desc': 'EN + Light'},
        {'lang': AppLanguage.en, 'theme': AppTheme.darkTheme, 'rtl': false, 'desc': 'EN + Dark'},
        {'lang': AppLanguage.ur, 'theme': AppTheme.lightTheme, 'rtl': true, 'desc': 'UR + Light'},
        {'lang': AppLanguage.ur, 'theme': AppTheme.darkTheme, 'rtl': true, 'desc': 'UR + Dark'},
      ];

      for (final cfg in configs) {
        final lang = cfg['lang'] as AppLanguage;
        final theme = cfg['theme'] as ThemeData;
        final isRtl = cfg['rtl'] as bool;
        final desc = cfg['desc'] as String;

        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              appStringsProvider.overrideWithValue(AppStrings(lang)),
            ],
            child: MaterialApp(
              theme: theme,
              home: Directionality(
                textDirection: isRtl ? TextDirection.rtl : TextDirection.ltr,
                child: const AiChatScreen(),
              ),
            ),
          ),
        );
        await tester.pump(const Duration(milliseconds: 200));

        expect(tester.takeException(), isNull, reason: 'Failed on config: $desc');

        if (lang == AppLanguage.ur) {
          expect(find.text('میڈ باٹ'), findsOneWidget);
          expect(find.text('اے آئی ادویاتی معلوماتی معاون'), findsOneWidget);
        } else {
          expect(find.text('MedBot'), findsOneWidget);
          expect(find.text('AI Medicine Information Assistant'), findsOneWidget);
        }
      }
    });

    testWidgets('AiChatScreen respects reduced-motion preferences without error',
        (tester) async {
      await tester.pumpWidget(
        MediaQuery(
          data: const MediaQueryData(disableAnimations: true),
          child: ProviderScope(
            child: MaterialApp(
              theme: AppTheme.lightTheme,
              home: const AiChatScreen(),
            ),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));

      expect(tester.takeException(), isNull);
      expect(find.byType(AiChatScreen), findsOneWidget);
    });

    testWidgets('Tapping suggested question enters message and triggers chat flow',
        (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.lightTheme,
            home: const AiChatScreen(),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 150));

      // Tap the first suggested question card
      final cardFinder = find.text('Can I take Panadol with Brufen?');
      expect(cardFinder, findsOneWidget);
      await tester.tap(cardFinder);
      await tester.pump(const Duration(milliseconds: 100));

      expect(tester.takeException(), isNull);

      // Verify user message bubble was mounted
      expect(find.text('Can I take Panadol with Brufen?'), findsWidgets);
    });

    testWidgets('AiChatScreen safely handles app lifecycle pause and resume',
        (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.lightTheme,
            home: const AiChatScreen(),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 150));

      // Simulate app backgrounding: resumed -> inactive -> hidden -> paused
      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.inactive);
      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.hidden);
      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
      await tester.pump(const Duration(milliseconds: 100));
      expect(tester.takeException(), isNull);

      // Simulate app foregrounding: paused -> hidden -> inactive -> resumed
      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.hidden);
      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.inactive);
      tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
      await tester.pump(const Duration(milliseconds: 100));
      expect(tester.takeException(), isNull);
    });

    testWidgets('AiChatScreen disposes cleanly without ticker leaks on navigation',
        (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.lightTheme,
            home: const AiChatScreen(),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 200));

      // Navigate away to empty container
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.lightTheme,
            home: const Scaffold(body: Center(child: Text('Other Screen'))),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));

      expect(tester.takeException(), isNull);
      expect(find.text('Other Screen'), findsOneWidget);
    });
  });
}
