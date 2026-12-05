import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../core/localization/app_strings.dart';

class ThemeModeNotifier extends Notifier<ThemeMode> {
  static const _key = 'medscan_theme_mode';

  @override
  ThemeMode build() {
    _loadFromPrefs();
    return ThemeMode.light;
  }

  Future<void> _loadFromPrefs() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final saved = prefs.getString(_key);
      if (saved == 'dark') {
        state = ThemeMode.dark;
      } else if (saved == 'light') {
        state = ThemeMode.light;
      } else if (saved == 'system') {
        state = ThemeMode.system;
      }
    } catch (e) {
      debugPrint('[ThemeModeNotifier] Failed to load saved theme: $e');
    }
  }

  Future<void> toggleTheme() async {
    final newMode = state == ThemeMode.light ? ThemeMode.dark : ThemeMode.light;
    await setTheme(newMode);
  }

  Future<void> setTheme(ThemeMode mode) async {
    state = mode;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_key, mode.name);
    } catch (e) {
      debugPrint('[ThemeModeNotifier] Failed to persist theme: $e');
    }
  }
}

final themeModeProvider = NotifierProvider<ThemeModeNotifier, ThemeMode>(() {
  return ThemeModeNotifier();
});

class LanguageNotifier extends Notifier<AppLanguage> {
  static const _key = 'medscan_language';

  @override
  AppLanguage build() {
    _loadFromPrefs();
    return AppLanguage.en;
  }

  Future<void> _loadFromPrefs() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final saved = prefs.getString(_key);
      if (saved == 'ur') {
        state = AppLanguage.ur;
      } else if (saved == 'en') {
        state = AppLanguage.en;
      }
    } catch (e) {
      debugPrint('[LanguageNotifier] Failed to load saved language: $e');
    }
  }

  Future<void> toggleLanguage() async {
    final next = state == AppLanguage.en ? AppLanguage.ur : AppLanguage.en;
    await setLanguage(next);
  }

  Future<void> setLanguage(AppLanguage language) async {
    state = language;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_key, language == AppLanguage.ur ? 'ur' : 'en');
    } catch (e) {
      debugPrint('[LanguageNotifier] Failed to persist language: $e');
    }
  }
}

final languageProvider = NotifierProvider<LanguageNotifier, AppLanguage>(() {
  return LanguageNotifier();
});

final appStringsProvider = Provider<AppStrings>((ref) {
  final lang = ref.watch(languageProvider);
  return AppStrings(lang);
});

// --- Onboarding State (AsyncNotifier for reactive updates) ---
class OnboardingNotifier extends AsyncNotifier<bool> {
  @override
  Future<bool> build() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getBool('has_seen_onboarding') ?? false;
  }

  /// Call this when user finishes onboarding — updates state immediately
  /// so the router redirect fires right away without waiting for prefs.
  Future<void> markSeen() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('has_seen_onboarding', true);
    state = const AsyncData(true); // ← reactive update triggers router
  }
}

final hasSeenOnboardingProvider =
    AsyncNotifierProvider<OnboardingNotifier, bool>(OnboardingNotifier.new);
