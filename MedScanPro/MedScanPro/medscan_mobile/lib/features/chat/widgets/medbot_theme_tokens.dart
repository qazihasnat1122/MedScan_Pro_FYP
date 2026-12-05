import 'package:flutter/material.dart';

/// Explicit color tokens for MedBot (Healthcare Assistant UI).
/// 
/// Strictly aligned with Section 2.2 (Light Mode) and Section 2.3 (Dark Mode)
/// of the clinical MedScan Pro design specification.
class MedBotThemeTokens {
  final Color screenBg;
  final Color assistantBubble;
  final Color userBubble;
  final Color userText;
  final Color primaryText;
  final Color secondaryText;
  final Color tealAccent;
  final Color cardBorder;
  final Color inputBg;
  final Color sendButton;
  final Color sendIcon;
  final Color disclaimerBg;
  final Color disclaimerBorder;
  final Color disclaimerText;
  final Color disclaimerIcon;

  const MedBotThemeTokens({
    required this.screenBg,
    required this.assistantBubble,
    required this.userBubble,
    required this.userText,
    required this.primaryText,
    required this.secondaryText,
    required this.tealAccent,
    required this.cardBorder,
    required this.inputBg,
    required this.sendButton,
    required this.sendIcon,
    required this.disclaimerBg,
    required this.disclaimerBorder,
    required this.disclaimerText,
    required this.disclaimerIcon,
  });

  /// Light Mode Palette:
  /// - Screen background: #F1F6FA
  /// - Assistant bubble: #FFFFFF
  /// - User bubble: #0F766E (text #FFFFFF)
  /// - Primary text: #102438
  /// - Secondary text: #475569
  /// - Teal accent: #0D9488
  /// - Card borders: #DCE6EB
  /// - Input field background: #FFFFFF
  /// - Send button: #0F766E
  static const MedBotThemeTokens light = MedBotThemeTokens(
    screenBg: Color(0xFFF1F6FA),
    assistantBubble: Color(0xFFFFFFFF),
    userBubble: Color(0xFF0F766E),
    userText: Color(0xFFFFFFFF),
    primaryText: Color(0xFF102438),
    secondaryText: Color(0xFF475569),
    tealAccent: Color(0xFF0D9488),
    cardBorder: Color(0xFFDCE6EB),
    inputBg: Color(0xFFFFFFFF),
    sendButton: Color(0xFF0F766E),
    sendIcon: Color(0xFFFFFFFF),
    disclaimerBg: Color(0xFFFEF3C7),
    disclaimerBorder: Color(0xFFFDE68A),
    disclaimerText: Color(0xFF92400E),
    disclaimerIcon: Color(0xFFD97706),
  );

  /// Dark Mode Palette:
  /// - Screen background: #08151E
  /// - Assistant bubble: #172B38
  /// - User bubble: #115E59 (text #FFFFFF)
  /// - Primary text: #F1F5F9
  /// - Secondary text: #94A3B8
  /// - Teal accent: #2DD4BF
  /// - Card borders: #294156
  /// - Input field background: #142631
  /// - Send button: #2DD4BF (icon #082F2B)
  static const MedBotThemeTokens dark = MedBotThemeTokens(
    screenBg: Color(0xFF08151E),
    assistantBubble: Color(0xFF172B38),
    userBubble: Color(0xFF115E59),
    userText: Color(0xFFFFFFFF),
    primaryText: Color(0xFFF1F5F9),
    secondaryText: Color(0xFF94A3B8),
    tealAccent: Color(0xFF2DD4BF),
    cardBorder: Color(0xFF294156),
    inputBg: Color(0xFF142631),
    sendButton: Color(0xFF2DD4BF),
    sendIcon: Color(0xFF082F2B),
    disclaimerBg: Color(0x3D451A03), // subtle amber/brown dark tint
    disclaimerBorder: Color(0xFF78350F),
    disclaimerText: Color(0xFFFDE68A),
    disclaimerIcon: Color(0xFFF59E0B),
  );

  static MedBotThemeTokens of(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return isDark ? dark : light;
  }
}
