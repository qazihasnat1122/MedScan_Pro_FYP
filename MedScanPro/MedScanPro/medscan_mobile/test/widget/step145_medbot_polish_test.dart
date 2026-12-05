import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/core/theme/app_theme.dart';
import 'package:medscan_mobile/features/chat/ai_chat_screen.dart';
import 'package:medscan_mobile/features/chat/widgets/medbot_header.dart';
import 'package:medscan_mobile/features/chat/widgets/formatted_chat_bubble_text.dart';

void main() {
  group('Step 145: MedBot Header Visibility, Legacy API Key Removal, & Markdown Tests', () {

    testWidgets('1. Header Visibility in Light Mode: MedBotHeader title & subtitle have high contrast on navy gradient', (tester) async {
      tester.view.physicalSize = const Size(360, 780);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.lightTheme,
            home: const AiChatScreen(),
          ),
        ),
      );
      await tester.pumpAndSettle();

      // Find MedBotHeader
      expect(find.byType(MedBotHeader), findsOneWidget);

      // Title & subtitle texts
      final titleFinder = find.text('MedBot');
      expect(titleFinder, findsOneWidget);
      final titleText = tester.widget<Text>(titleFinder);
      expect(titleText.style?.color, equals(Colors.white));

      final subtitleFinder = find.text('AI Medicine Information Assistant');
      expect(subtitleFinder, findsOneWidget);
      final subtitleText = tester.widget<Text>(subtitleFinder);
      expect(subtitleText.style?.color, equals(const Color(0xFFCBD5E1)));

      expect(tester.takeException(), isNull);
    });

    testWidgets('2. Header Visibility in Dark Mode: MedBotHeader title & subtitle have high contrast on dark navy', (tester) async {
      tester.view.physicalSize = const Size(360, 780);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.darkTheme,
            home: const AiChatScreen(),
          ),
        ),
      );
      await tester.pumpAndSettle();

      // Find MedBotHeader in dark mode
      expect(find.byType(MedBotHeader), findsOneWidget);

      // Title & subtitle in dark mode
      final titleFinder = find.text('MedBot');
      expect(titleFinder, findsOneWidget);
      final titleText = tester.widget<Text>(titleFinder);
      expect(titleText.style?.color, equals(Colors.white));

      final subtitleFinder = find.text('AI Medicine Information Assistant');
      expect(subtitleFinder, findsOneWidget);
      final subtitleText = tester.widget<Text>(subtitleFinder);
      expect(subtitleText.style?.color, equals(const Color(0xFFCBD5E1)));

      expect(tester.takeException(), isNull);
    });

    testWidgets('3. Legacy API Key UI is completely removed from MedBot AppBar', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.lightTheme,
            home: const AiChatScreen(),
          ),
        ),
      );
      await tester.pumpAndSettle();

      // Ensure key icon does NOT exist in AppBar
      expect(find.byIcon(Icons.vpn_key_outlined), findsNothing);
      expect(find.byTooltip('Gemini LLM Key'), findsNothing);

      // Verify legitimate 'Clear Chat' action remains present via MedBotHeader
      expect(find.byIcon(Icons.refresh_rounded), findsOneWidget);
      
      // Tap Clear Chat and verify confirmation dialog opens
      await tester.tap(find.byIcon(Icons.refresh_rounded));
      await tester.pumpAndSettle();
      expect(find.byType(AlertDialog), findsOneWidget);
    });

    testWidgets('4. Markdown formatting: Converts bold, headings, and bullet points without raw markdown syntax', (tester) async {
      const rawMarkdown = '''### Clinical Summary
**Category & Action:** Pain relief and antipyretic
* **Active Salt:** Paracetamol 500mg
* **Maximum Daily Dose:** Do not exceed 4,000mg in 24 hours
1. Take with a glass of water
2. Do not double dose''';

      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: FormattedChatBubbleText(
              text: rawMarkdown,
              baseStyle: TextStyle(fontSize: 14, color: Colors.black87),
              isUser: false,
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      // Raw '**' asterisks must NOT be rendered as literal text
      expect(find.textContaining('**Category'), findsNothing);
      expect(find.textContaining('**Active'), findsNothing);

      // Clean formatted text must be present
      expect(find.textContaining('Clinical Summary'), findsOneWidget);
      expect(find.textContaining('Category & Action:'), findsOneWidget);
      expect(find.textContaining('Pain relief and antipyretic'), findsOneWidget);
      expect(find.textContaining('Paracetamol 500mg'), findsOneWidget);

      expect(tester.takeException(), isNull);
    });

    testWidgets('5. Narrow screen responsiveness: Renders formatted assistant response on 320dp screen with zero overflow', (tester) async {
      tester.view.physicalSize = const Size(320, 640);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      const longContent = '''### Detailed Comparison & Formulation
* **Panadol (Paracetamol):** Very long clinical explanation about how paracetamol acts on the central nervous system to reduce fever and treat mild-to-moderate pain without gastric ulceration.
* **Brufen (Ibuprofen):** An NSAID with anti-inflammatory properties that inhibits COX enzymes and requires food intake to prevent stomach upset.
1. Always confirm dosage with your prescribing doctor or pharmacist before alternating between treatments.''';

      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: SingleChildScrollView(
              child: SizedBox(
                width: 320,
                child: FormattedChatBubbleText(
                  text: longContent,
                  baseStyle: TextStyle(fontSize: 13, color: Colors.black),
                ),
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(tester.takeException(), isNull);
    });
  });
}
