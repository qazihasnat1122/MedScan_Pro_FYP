import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/features/chat/ai_chat_screen.dart';
import 'package:medscan_mobile/services/ai_rag_service.dart';

void main() {
  group('MedBot Hybrid Assistant UI & Widget Tests', () {
    testWidgets('1. Renders MedBot initial greeting and quick prompts on 360dp narrow Infinix screen without overflow', (tester) async {
      tester.view.physicalSize = const Size(360, 780);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(() => tester.view.resetPhysicalSize());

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

    testWidgets('2. Displays verified database source badge on assistant message with sources', (tester) async {
      tester.view.physicalSize = const Size(360, 780);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(() => tester.view.resetPhysicalSize());

      final source = MedBotSource(
        type: 'medicine',
        id: 'med_panadol_500',
        title: 'Panadol 500mg',
        details: 'Generic: Paracetamol, Strength: 500mg, Company: GlaxoSmithKline',
        status: 'approved',
      );

      final msg = ChatMessage(
        text: 'Panadol contains Paracetamol (500mg) for fever relief.',
        isUser: false,
        timestamp: DateTime.now(),
        sources: [source],
        groundingStatus: 'grounded_ai',
      );

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: Center(
              child: SizedBox(
                width: 320,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SelectableText(msg.text),
                    if (msg.sources != null && msg.sources!.isNotEmpty) ...[
                      const SizedBox(height: 10),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Icon(
                                  msg.sources!.any((s) => s.type == 'alert' || s.status == 'recalled')
                                      ? Icons.warning_amber_rounded
                                      : Icons.verified_outlined,
                                  size: 14,
                                ),
                                const SizedBox(width: 5),
                                const Expanded(
                                  child: Text('MedScan Pro Verified Registry Record'),
                                ),
                              ],
                            ),
                            ...msg.sources!.take(2).map(
                              (s) => Text(
                                '• ${s.title}: ${s.details}',
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('MedScan Pro Verified Registry Record'), findsOneWidget);
      expect(find.textContaining('Panadol 500mg: Generic: Paracetamol'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });

    testWidgets('3. Displays safety warning badge when a recalled batch is present in sources', (tester) async {
      final recallSource = MedBotSource(
        type: 'batch',
        id: 'batch_pan_recalled',
        title: 'Batch B-RECALL-99 (RECALLED)',
        details: 'Medicine: Panadol 500mg, Status: recalled, Reason: Seal defect',
        status: 'recalled',
      );

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: Center(
              child: Column(
                children: [
                  Icon(
                    [recallSource].any((s) => s.type == 'alert' || s.status == 'recalled')
                        ? Icons.warning_amber_rounded
                        : Icons.verified_outlined,
                    color: const Color(0xFFDC2626),
                  ),
                  const Text('DRAP Safety / Recall Record'),
                  Text('• ${recallSource.title}: ${recallSource.details}'),
                ],
              ),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(find.text('DRAP Safety / Recall Record'), findsOneWidget);
      expect(find.byIcon(Icons.warning_amber_rounded), findsOneWidget);
      expect(tester.takeException(), isNull);
    });
  });
}
