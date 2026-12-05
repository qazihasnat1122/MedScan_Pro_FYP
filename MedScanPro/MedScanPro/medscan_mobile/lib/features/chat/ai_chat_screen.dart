import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/localization/app_strings.dart';
import '../../providers/medication_providers.dart';
import '../../providers/pharmacy_providers.dart';
import '../../providers/safety_providers.dart';
import '../../services/ai_rag_service.dart';
import '../../providers/app_settings_providers.dart';
import 'widgets/formatted_chat_bubble_text.dart';
import 'widgets/medbot_header.dart';
import 'widgets/medbot_theme_tokens.dart';
import 'widgets/medbot_typing_indicator.dart';

class ChatMessage {
  final String text;
  final bool isUser;
  final DateTime timestamp;
  final List<String>? suggestions;
  final List<MedBotSource>? sources;
  final String? groundingStatus;
  final String? modelUsed;

  ChatMessage({
    required this.text,
    required this.isUser,
    required this.timestamp,
    this.suggestions,
    this.sources,
    this.groundingStatus,
    this.modelUsed,
  });
}

class AiChatScreen extends ConsumerStatefulWidget {
  const AiChatScreen({super.key});

  @override
  ConsumerState<AiChatScreen> createState() => _AiChatScreenState();
}

class _AiChatScreenState extends ConsumerState<AiChatScreen> {
  final List<ChatMessage> _messages = [];
  final TextEditingController _inputCtrl = TextEditingController();
  final ScrollController _scrollCtrl = ScrollController();
  final AiRagService _ragService = AiRagService();
  bool _isTyping = false;

  final List<String> _quickPrompts = [
    'Can I take Panadol with Brufen?',
    'What should I do if I missed a dose?',
    'Side effects of Glucophage 500mg?',
    'How to check if medicine packaging is fake?',
    'Best time to take antibiotics?',
  ];

  @override
  void initState() {
    super.initState();
    _messages.add(
      ChatMessage(
        text:
            'Hello! I am MedBot, your AI Medicine Information Assistant.\n\nI provide AI-generated medicine information for reference only. I can check dosage guidelines, food instructions, and missed dose advice. Remember that I do not diagnose medical conditions.\n\nHow can I help you today?',
        isUser: false,
        timestamp: DateTime.now(),
        suggestions: _quickPrompts.take(3).toList(),
      ),
    );
  }

  @override
  void dispose() {
    _inputCtrl.dispose();
    _scrollCtrl.dispose();
    super.dispose();
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollCtrl.hasClients) {
        _scrollCtrl.animateTo(
          _scrollCtrl.position.maxScrollExtent,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  bool _isPharmacySearchQuery(String text) {
    final lower = text.toLowerCase();
    final hasPharmacyTerm = lower.contains('pharmacy') ||
        lower.contains('pharmacies') ||
        lower.contains('medical store') ||
        lower.contains('chemist') ||
        lower.contains('dawaai ki dukan') ||
        lower.contains('dawakhana');
    final hasLocationTerm = lower.contains('near') ||
        lower.contains('close') ||
        lower.contains('where') ||
        lower.contains('find') ||
        lower.contains('locate') ||
        lower.contains('kahan') ||
        lower.contains('aas paas') ||
        lower.contains('around');
    return hasPharmacyTerm && hasLocationTerm;
  }

  void _handleSend([String? presetText]) async {
    final query = presetText ?? _inputCtrl.text.trim();
    if (query.isEmpty) return;

    if (presetText == null) {
      _inputCtrl.clear();
    }

    setState(() {
      _messages.add(
        ChatMessage(text: query, isUser: true, timestamp: DateTime.now()),
      );
      _isTyping = true;
    });
    _scrollToBottom();

    // 1. Separate Pharmacy Discovery from Ordinary Medical Queries (Phase 4)
    if (_isPharmacySearchQuery(query)) {
      String pharmacyReply;
      try {
        final locationService = ref.read(deviceLocationServiceProvider);
        final locResult = await locationService.getCurrentDeviceLocation();
        if (!locResult.isSuccess || locResult.coordinates == null) {
          throw Exception(locResult.message);
        }
        final userCoords = locResult.coordinates!;
        final repo = ref.read(pharmacyRepositoryProvider);
        final fetchResult = await repo.fetchNearbyRealPharmacies(
          latitude: userCoords.latitude,
          longitude: userCoords.longitude,
          radiusMeters: 5000,
        );

        if (fetchResult.pharmacies.isNotEmpty) {
          final buffer = StringBuffer();
          buffer.writeln('📍 **Nearby Pharmacies Grounded in Map Data**:');
          buffer.writeln(
            'Found ${fetchResult.pharmacies.length} verified locations near your current coordinates (${userCoords.latitude.toStringAsFixed(3)}, ${userCoords.longitude.toStringAsFixed(3)}):\n',
          );
          for (int i = 0; i < fetchResult.pharmacies.length && i < 5; i++) {
            final p = fetchResult.pharmacies[i];
            final distStr = p.approximateDistanceKm.isFinite
                ? '${p.approximateDistanceKm.toStringAsFixed(1)} km away'
                : '';
            buffer.writeln(
              '${i + 1}. **${p.name}** ${distStr.isNotEmpty ? "($distStr)" : ""}',
            );
            if (p.fullAddress.isNotEmpty) {
              buffer.writeln('   • Address: ${p.fullAddress}');
            }
            if (p.phone.isNotEmpty) {
              buffer.writeln('   • Phone: ${p.phone}');
            }
            if (p.mapsUri != null && p.mapsUri!.isNotEmpty) {
              buffer.writeln('   • [View on Google Maps](${p.mapsUri})');
            }
            buffer.writeln();
          }
          buffer.writeln(
            '⚠️ *Operating hours and medicine stock are not guaranteed — call ahead to confirm availability.*',
          );
          pharmacyReply = buffer.toString();
        } else {
          pharmacyReply =
              'No nearby pharmacies could be found near your current coordinates through the configured map service.\n\n'
              '• You can open the dedicated **Nearby Pharmacies** tab for an expanded radius search.\n'
              '• Always buy medicines from licensed, verified pharmacies.';
        }
      } catch (e) {
        pharmacyReply =
            'Unable to search nearby pharmacies from live GPS location: ${e.toString().replaceAll("Exception:", "").trim()}.\n\n'
            'Please verify location permissions or open the **Nearby Pharmacies** map tab.';
      }

      if (!mounted) return;
      setState(() {
        _isTyping = false;
        _messages.add(
          ChatMessage(
            text: pharmacyReply,
            isUser: false,
            timestamp: DateTime.now(),
            suggestions: ['Open Nearby Pharmacies Map', 'Emergency SOS details'],
          ),
        );
      });
      _scrollToBottom();
      return;
    }

    // 2. RAG RETRIEVAL: Pull active medications & emergency profile
    final activeMeds = ref.read(myMedicationsProvider).value ?? [];
    final emergencyProfile = ref.read(emergencyProfileProvider).value;

    // Convert conversation history for multi-turn reasoning context
    final history = _messages.take(_messages.length - 1).map((m) {
      return {
        'role': m.isUser ? 'user' : 'assistant',
        'content': m.text,
      };
    }).toList();

    // 3. LLM GENERATION: Query Health & Medicine Consultant
    try {
      final currentLang = ref.read(languageProvider);
      final preferredLang = currentLang == AppLanguage.ur ? 'ur' : 'en';

      final result = await _ragService.queryConsultantDetailed(
        userQuery: query,
        activeMeds: activeMeds,
        emergencyProfile: emergencyProfile,
        conversationHistory: history,
        preferredLanguage: preferredLang,
      );

      if (!mounted) return;
      setState(() {
        _isTyping = false;
        _messages.add(
          ChatMessage(
            text: result.text,
            isUser: false,
            timestamp: DateTime.now(),
            suggestions: _generateFollowUps(query),
            sources: result.sources,
            groundingStatus: result.groundingStatus,
            modelUsed: result.modelUsed,
          ),
        );
      });
      _scrollToBottom();
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _isTyping = false;
        _messages.add(
          ChatMessage(
            text:
                'I could not complete the request right now due to a network or service issue.\n\n$e',
            isUser: false,
            timestamp: DateTime.now(),
            suggestions: ['Try again', 'Check drug interactions'],
          ),
        );
      });
      _scrollToBottom();
    }
  }

  List<String> _generateFollowUps(String query) {
    final lower = query.toLowerCase();
    if (lower.contains('panadol') || lower.contains('brufen')) {
      return [
        'What is max daily dose of Panadol?',
        'Can I take with food?',
        'Alternate dose schedule',
      ];
    }
    if (lower.contains('missed')) {
      return [
        'How to set voice reminders?',
        'Adjust notification sound',
        'View active schedule',
      ];
    }
    return [
      'Check drug interactions',
      'How to scan barcode?',
      'Emergency SOS details',
    ];
  }

  Future<void> _showResetChatDialog(AppStrings strings) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(strings.clearChatTitle),
        content: Text(strings.clearChatConfirm),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: Text(strings.cancelAction),
          ),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: const Color(0xFFDC2626),
            ),
            onPressed: () => Navigator.of(ctx).pop(true),
            child: Text(strings.clearChatAction),
          ),
        ],
      ),
    );

    if (confirmed == true && mounted) {
      setState(() {
        _messages.clear();
        _messages.add(
          ChatMessage(
            text: strings.isUrdu
                ? 'گفتگو کی تاریخ صاف کر دی گئی ہے۔ اب میں آپ کی ادویات سے متعلق کیا مدد کر سکتا ہوں؟'
                : 'Chat history cleared. How can I assist you with your medications now?',
            isUser: false,
            timestamp: DateTime.now(),
            suggestions: _quickPrompts.take(3).toList(),
          ),
        );
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final strings = ref.watch(appStringsProvider);
    final tokens = MedBotThemeTokens.of(context);

    final suggestedCards = [
      _SuggestedQuestionData(
        icon: Icons.medication_outlined,
        question: strings.suggestedQuestion1,
      ),
      _SuggestedQuestionData(
        icon: Icons.event_repeat_rounded,
        question: strings.suggestedQuestion2,
      ),
      _SuggestedQuestionData(
        icon: Icons.science_outlined,
        question: strings.suggestedQuestion3,
      ),
    ];

    return Scaffold(
      backgroundColor: tokens.screenBg,
      appBar: MedBotHeader(
        title: strings.medBotTitle,
        subtitle: strings.medBotSubtitle,
        isLoading: _isTyping,
        onReset: () => _showResetChatDialog(strings),
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 720),
          child: Column(
            children: [
              // ── 1. Medical Safety Disclaimer Banner ─────────────────────
              Container(
                margin: const EdgeInsets.fromLTRB(16, 12, 16, 6),
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                decoration: BoxDecoration(
                  color: tokens.disclaimerBg,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: tokens.disclaimerBorder, width: 1),
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Padding(
                      padding: const EdgeInsets.only(top: 1.5),
                      child: Icon(
                        tokens.disclaimerIcon == const Color(0xFFF59E0B)
                            ? Icons.warning_amber_rounded
                            : Icons.info_outline,
                        size: 16,
                        color: tokens.disclaimerIcon,
                      ),
                    ),
                    const SizedBox(width: 9),
                    Expanded(
                      child: Text(
                        strings.aiDisclaimer,
                        style: TextStyle(
                          fontSize: 11.5,
                          height: 1.38,
                          color: tokens.disclaimerText,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ),
                  ],
                ),
              ),

              // ── 2. Chat Messages & Suggested Question Cards ─────────────
              Expanded(
                child: ListView.builder(
                  controller: _scrollCtrl,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 10,
                  ),
                  itemCount: _messages.length + (_messages.length <= 1 ? 1 : 0),
                  itemBuilder: (context, index) {
                    if (index < _messages.length) {
                      final msg = _messages[index];
                      return _AnimatedMessageBubble(
                        key: ValueKey('${msg.timestamp.millisecondsSinceEpoch}_$index'),
                        child: _buildMessageItem(msg, tokens, strings),
                      );
                    }

                    // Suggested Questions Section shown under the welcome message
                    return Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const SizedBox(height: 12),
                        Padding(
                          padding: const EdgeInsets.only(left: 4, bottom: 8),
                          child: Text(
                            strings.suggestedQuestionsHeader,
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: tokens.secondaryText,
                              letterSpacing: 0.3,
                            ),
                          ),
                        ),
                        ...List.generate(suggestedCards.length, (cardIdx) {
                          final item = suggestedCards[cardIdx];
                          return _SuggestedQuestionCard(
                            key: ValueKey('suggested_card_$cardIdx'),
                            icon: item.icon,
                            question: item.question,
                            tokens: tokens,
                            index: cardIdx,
                            onTap: () => _handleSend(item.question),
                          );
                        }),
                        const SizedBox(height: 8),
                      ],
                    );
                  },
                ),
              ),

              // ── 3. Animated Typing Indicator ───────────────────────────
              if (_isTyping)
                MedBotTypingIndicator(statusText: strings.medBotTyping),

              // ── 4. Message Input Composer ──────────────────────────────
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                decoration: BoxDecoration(
                  color: tokens.screenBg,
                  border: Border(
                    top: BorderSide(color: tokens.cardBorder, width: 1),
                  ),
                ),
                child: SafeArea(
                  top: false,
                  child: Row(
                    children: [
                      Expanded(
                        child: Container(
                          decoration: BoxDecoration(
                            color: tokens.inputBg,
                            borderRadius: BorderRadius.circular(24),
                            border: Border.all(
                              color: tokens.cardBorder,
                              width: 1,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withValues(alpha: 0.02),
                                blurRadius: 6,
                                offset: const Offset(0, 2),
                              ),
                            ],
                          ),
                          child: TextField(
                            controller: _inputCtrl,
                            textInputAction: TextInputAction.send,
                            style: TextStyle(
                              color: tokens.primaryText,
                              fontSize: 14,
                            ),
                            onSubmitted: (_) => _handleSend(),
                            decoration: InputDecoration(
                              hintText: strings.askMedicationQuestion,
                              hintStyle: TextStyle(
                                fontSize: 13,
                                color: tokens.secondaryText.withValues(alpha: 0.7),
                              ),
                              contentPadding: const EdgeInsets.symmetric(
                                horizontal: 18,
                                vertical: 12,
                              ),
                              border: InputBorder.none,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 10),
                      _SendButton(
                        tokens: tokens,
                        onPressed: () => _handleSend(),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildMessageItem(
    ChatMessage msg,
    MedBotThemeTokens tokens,
    AppStrings strings,
  ) {
    final isUser = msg.isUser;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment:
            isUser ? CrossAxisAlignment.end : CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment:
                isUser ? MainAxisAlignment.end : MainAxisAlignment.start,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              if (!isUser) ...[
                Container(
                  width: 34,
                  height: 34,
                  decoration: BoxDecoration(
                    color: tokens.tealAccent.withValues(alpha: 0.15),
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: tokens.tealAccent.withValues(alpha: 0.3),
                      width: 1,
                    ),
                  ),
                  child: Icon(
                    Icons.smart_toy_outlined,
                    color: tokens.tealAccent,
                    size: 18,
                  ),
                ),
                const SizedBox(width: 8),
              ],
              Flexible(
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 16,
                    vertical: 12,
                  ),
                  decoration: BoxDecoration(
                    color: isUser ? tokens.userBubble : tokens.assistantBubble,
                    borderRadius: BorderRadius.circular(18).copyWith(
                      bottomRight: isUser
                          ? const Radius.circular(4)
                          : const Radius.circular(18),
                      bottomLeft: !isUser
                          ? const Radius.circular(4)
                          : const Radius.circular(18),
                    ),
                    border: isUser
                        ? null
                        : Border.all(color: tokens.cardBorder, width: 1),
                    boxShadow: [
                      BoxShadow(
                        color: isUser
                            ? tokens.userBubble.withValues(alpha: 0.22)
                            : Colors.black.withValues(alpha: 0.04),
                        blurRadius: 8,
                        offset: const Offset(0, 2),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      FormattedChatBubbleText(
                        text: msg.text,
                        baseStyle: TextStyle(
                          fontSize: 14,
                          height: 1.48,
                          color: isUser ? tokens.userText : tokens.primaryText,
                        ),
                        isUser: isUser,
                      ),
                      if (!isUser &&
                          msg.sources != null &&
                          msg.sources!.isNotEmpty) ...[
                        const SizedBox(height: 10),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 8,
                          ),
                          decoration: BoxDecoration(
                            color: isDark
                                ? const Color(0xFF042F2E)
                                : const Color(0xFFF0FDFA),
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(
                              color: isDark
                                  ? const Color(0xFF115E59)
                                  : const Color(0xFF99F6E4),
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Icon(
                                    msg.sources!.any(
                                          (s) =>
                                              s.type == 'alert' ||
                                              s.status == 'recalled',
                                        )
                                        ? Icons.warning_amber_rounded
                                        : Icons.verified_outlined,
                                    size: 14,
                                    color: msg.sources!.any(
                                          (s) =>
                                              s.type == 'alert' ||
                                              s.status == 'recalled',
                                        )
                                        ? const Color(0xFFDC2626)
                                        : tokens.tealAccent,
                                  ),
                                  const SizedBox(width: 5),
                                  Expanded(
                                    child: Text(
                                      msg.sources!.any(
                                            (s) =>
                                                s.type == 'alert' ||
                                                s.status == 'recalled',
                                          )
                                          ? 'DRAP Safety / Recall Record'
                                          : 'MedScan Pro Verified Registry Record',
                                      style: TextStyle(
                                        fontSize: 11,
                                        fontWeight: FontWeight.bold,
                                        color: msg.sources!.any(
                                              (s) =>
                                                  s.type == 'alert' ||
                                                  s.status == 'recalled',
                                            )
                                            ? const Color(0xFFDC2626)
                                            : tokens.tealAccent,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 4),
                              ...msg.sources!.take(2).map(
                                (s) => Padding(
                                  padding: const EdgeInsets.only(top: 2),
                                  child: Text(
                                    '• ${s.title}: ${s.details}',
                                    maxLines: 2,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontSize: 10.5,
                                      color: tokens.secondaryText,
                                      height: 1.3,
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                      if (!isUser) ...[
                        const SizedBox(height: 8),
                        Wrap(
                          spacing: 12,
                          runSpacing: 6,
                          crossAxisAlignment: WrapCrossAlignment.center,
                          children: [
                            InkWell(
                              onTap: () {
                                Clipboard.setData(
                                  ClipboardData(text: msg.text),
                                );
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text(strings.copiedToClipboard),
                                    duration: const Duration(seconds: 1),
                                    behavior: SnackBarBehavior.floating,
                                  ),
                                );
                              },
                              borderRadius: BorderRadius.circular(4),
                              child: Padding(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 4,
                                  vertical: 2,
                                ),
                                child: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Icon(
                                      Icons.copy,
                                      size: 14,
                                      color: tokens.secondaryText,
                                    ),
                                    const SizedBox(width: 4),
                                    Text(
                                      strings.copyResponse,
                                      style: TextStyle(
                                        fontSize: 11,
                                        color: tokens.secondaryText,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                            InkWell(
                              onTap: () {
                                SystemSound.play(SystemSoundType.click);
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text(strings.voicePlaybackSimulated),
                                    duration: const Duration(seconds: 1),
                                    behavior: SnackBarBehavior.floating,
                                  ),
                                );
                              },
                              borderRadius: BorderRadius.circular(4),
                              child: Padding(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 4,
                                  vertical: 2,
                                ),
                                child: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Icon(
                                      Icons.volume_up_outlined,
                                      size: 14,
                                      color: tokens.tealAccent,
                                    ),
                                    const SizedBox(width: 4),
                                    Text(
                                      strings.isUrdu ? 'آواز' : 'Speak',
                                      style: TextStyle(
                                        fontSize: 11,
                                        color: tokens.tealAccent,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ],
                  ),
                ),
              ),
              if (isUser) ...[
                const SizedBox(width: 8),
                Container(
                  width: 34,
                  height: 34,
                  decoration: const BoxDecoration(
                    color: Color(0xFF0F172A),
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.person,
                    color: Colors.white,
                    size: 18,
                  ),
                ),
              ],
            ],
          ),

          // Follow-up recommendation chips
          if (msg.suggestions != null && msg.suggestions!.isNotEmpty) ...[
            const SizedBox(height: 8),
            Padding(
              padding: const EdgeInsets.only(left: 42),
              child: Wrap(
                spacing: 6,
                runSpacing: 6,
                children: msg.suggestions!.map((s) {
                  return ActionChip(
                    label: Text(
                      s,
                      style: TextStyle(
                        fontSize: 11,
                        color: tokens.tealAccent,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    backgroundColor: tokens.assistantBubble,
                    side: BorderSide(
                      color: tokens.tealAccent.withValues(alpha: 0.35),
                    ),
                    padding: const EdgeInsets.symmetric(
                      horizontal: 6,
                      vertical: 2,
                    ),
                    onPressed: () {
                      if (s == 'Open Nearby Pharmacies Map') {
                        context.push('/pharmacies');
                      } else {
                        _handleSend(s);
                      }
                    },
                  );
                }).toList(),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _SuggestedQuestionData {
  final IconData icon;
  final String question;

  const _SuggestedQuestionData({
    required this.icon,
    required this.question,
  });
}

/// Interactive Suggested Question Card with tactile press scale feedback
/// and sequential staggered entrance.
class _SuggestedQuestionCard extends StatefulWidget {
  final IconData icon;
  final String question;
  final MedBotThemeTokens tokens;
  final int index;
  final VoidCallback onTap;

  const _SuggestedQuestionCard({
    super.key,
    required this.icon,
    required this.question,
    required this.tokens,
    required this.index,
    required this.onTap,
  });

  @override
  State<_SuggestedQuestionCard> createState() => _SuggestedQuestionCardState();
}

class _SuggestedQuestionCardState extends State<_SuggestedQuestionCard>
    with SingleTickerProviderStateMixin {
  late final AnimationController _entranceController;
  late final Animation<double> _fadeAnimation;
  late final Animation<Offset> _slideAnimation;
  bool _isPressed = false;
  bool _initialized = false;

  @override
  void initState() {
    super.initState();
    _entranceController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 400),
    );

    _fadeAnimation = CurvedAnimation(
      parent: _entranceController,
      curve: Curves.easeOutCubic,
    );

    _slideAnimation = Tween<Offset>(
      begin: const Offset(0, 0.12),
      end: Offset.zero,
    ).animate(CurvedAnimation(
      parent: _entranceController,
      curve: Curves.easeOutCubic,
    ));
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_initialized) {
      _initialized = true;
      // Accessing inherited MediaQuery safely inside didChangeDependencies
      if (MediaQuery.of(context).disableAnimations) {
        _entranceController.value = 1.0;
      } else {
        Future.delayed(Duration(milliseconds: widget.index * 100), () {
          if (mounted) {
            _entranceController.forward();
          }
        });
      }
    }
  }

  @override
  void dispose() {
    _entranceController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = widget.tokens;

    Widget card = Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      decoration: BoxDecoration(
        color: tokens.assistantBubble,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: tokens.cardBorder, width: 1),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.02),
            blurRadius: 6,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: tokens.tealAccent.withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(10),
            ),
            child: Icon(
              widget.icon,
              size: 18,
              color: tokens.tealAccent,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              widget.question,
              style: TextStyle(
                fontSize: 13,
                fontWeight: FontWeight.w600,
                color: tokens.primaryText,
                height: 1.35,
              ),
            ),
          ),
          Icon(
            Icons.chevron_right_rounded,
            size: 20,
            color: tokens.secondaryText.withValues(alpha: 0.5),
          ),
        ],
      ),
    );

    return FadeTransition(
      opacity: _fadeAnimation,
      child: SlideTransition(
        position: _slideAnimation,
        child: GestureDetector(
          onTapDown: (_) => setState(() => _isPressed = true),
          onTapUp: (_) {
            setState(() => _isPressed = false);
            HapticFeedback.lightImpact();
            widget.onTap();
          },
          onTapCancel: () => setState(() => _isPressed = false),
          child: AnimatedScale(
            scale: _isPressed ? 0.97 : 1.0,
            duration: const Duration(milliseconds: 140),
            curve: Curves.easeOutCubic,
            child: card,
          ),
        ),
      ),
    );
  }
}

/// Circular Send Button with theme-aware colors and smooth press feedback.
class _SendButton extends StatefulWidget {
  final MedBotThemeTokens tokens;
  final VoidCallback onPressed;

  const _SendButton({
    required this.tokens,
    required this.onPressed,
  });

  @override
  State<_SendButton> createState() => _SendButtonState();
}

class _SendButtonState extends State<_SendButton> {
  bool _isPressed = false;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTapDown: (_) => setState(() => _isPressed = true),
      onTapUp: (_) {
        setState(() => _isPressed = false);
        HapticFeedback.lightImpact();
        widget.onPressed();
      },
      onTapCancel: () => setState(() => _isPressed = false),
      child: AnimatedScale(
        scale: _isPressed ? 0.92 : 1.0,
        duration: const Duration(milliseconds: 120),
        curve: Curves.easeOutCubic,
        child: Container(
          width: 44,
          height: 44,
          decoration: BoxDecoration(
            color: widget.tokens.sendButton,
            shape: BoxShape.circle,
            boxShadow: [
              BoxShadow(
                color: widget.tokens.sendButton.withValues(alpha: 0.35),
                blurRadius: 8,
                offset: const Offset(0, 3),
              ),
            ],
          ),
          alignment: Alignment.center,
          child: Icon(
            Icons.send_rounded,
            color: widget.tokens.sendIcon,
            size: 20,
          ),
        ),
      ),
    );
  }
}

/// Subtle slide and fade entrance micro-animation for newly added messages.
class _AnimatedMessageBubble extends StatefulWidget {
  final Widget child;

  const _AnimatedMessageBubble({
    super.key,
    required this.child,
  });

  @override
  State<_AnimatedMessageBubble> createState() => _AnimatedMessageBubbleState();
}

class _AnimatedMessageBubbleState extends State<_AnimatedMessageBubble>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<double> _fade;
  late final Animation<Offset> _slide;
  bool _initialized = false;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 300),
    );

    _fade = CurvedAnimation(
      parent: _controller,
      curve: Curves.easeOutCubic,
    );

    _slide = Tween<Offset>(
      begin: const Offset(0, 0.08),
      end: Offset.zero,
    ).animate(CurvedAnimation(
      parent: _controller,
      curve: Curves.easeOutCubic,
    ));
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_initialized) {
      _initialized = true;
      // Accessing inherited MediaQuery safely inside didChangeDependencies
      if (MediaQuery.of(context).disableAnimations) {
        _controller.value = 1.0;
      } else {
        _controller.forward();
      }
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return FadeTransition(
      opacity: _fade,
      child: SlideTransition(
        position: _slide,
        child: widget.child,
      ),
    );
  }
}
