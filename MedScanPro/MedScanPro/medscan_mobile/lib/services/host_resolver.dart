import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Centralized, router-independent host resolver for MedScan Pro mobile.
/// Dynamically resolves the target backend IP across:
/// 1. Compile-time `--dart-define=FIREBASE_EMULATOR_HOST=...`
/// 2. User-persisted preference in SharedPreferences ('medscan_emulator_host')
/// 3. Detected default fallback (192.168.100.8 or localhost)
class HostResolver {
  static const String prefsKey = 'medscan_emulator_host';
  static const String fallbackLanHost = '192.168.100.8';

  static String _currentHost = fallbackLanHost;

  /// Returns the actively configured emulator/backend host.
  static String get currentHost => _currentHost;

  /// Standard ports used by MedScan Pro local stack.
  static int get authPort => const int.fromEnvironment('AUTH_EMULATOR_PORT', defaultValue: 9099);
  static int get firestorePort => const int.fromEnvironment('FIRESTORE_EMULATOR_PORT', defaultValue: 8085);
  static int get storagePort => const int.fromEnvironment('STORAGE_EMULATOR_PORT', defaultValue: 9199);
  static int get webPort => 3000;

  /// Dynamic API endpoints resolved from current host.
  static String get prescriptionEndpoint => 'http://$currentHost:$webPort/api/prescriptions/extract';
  static String get chatEndpoint => 'http://$currentHost:$webPort/api/medbot/chat';

  /// Asynchronously resolves the host in priority order.
  static Future<String> resolveHost() async {
    // 1. Highest priority: explicit compile-time define
    const explicitHost = String.fromEnvironment('FIREBASE_EMULATOR_HOST', defaultValue: '');
    if (explicitHost.isNotEmpty) {
      _currentHost = explicitHost;
      return _currentHost;
    }

    // Offline / unit-test guard
    if (kIsWeb) {
      _currentHost = 'localhost';
      return _currentHost;
    }

    if (Platform.environment.containsKey('FLUTTER_TEST')) {
      _currentHost = 'localhost';
      return _currentHost;
    }

    // 2. Runtime persisted host from SharedPreferences
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedHost = prefs.getString(prefsKey);
      if (savedHost != null && savedHost.trim().isNotEmpty) {
        _currentHost = savedHost.trim();
        return _currentHost;
      }
    } catch (e) {
      debugPrint('[HostResolver] Could not read SharedPreferences: $e');
    }

    // 3. Fallback default
    if (defaultTargetPlatform == TargetPlatform.android) {
      _currentHost = fallbackLanHost;
    } else {
      _currentHost = 'localhost';
    }

    return _currentHost;
  }

  /// Persists a new host and updates memory cache.
  static Future<void> saveHost(String host) async {
    final cleaned = host.trim().replaceAll(RegExp(r'^https?://'), '').split(':').first;
    if (cleaned.isEmpty) return;

    _currentHost = cleaned;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(prefsKey, cleaned);
      debugPrint('[HostResolver] Saved emulator host: $cleaned');
    } catch (e) {
      debugPrint('[HostResolver] Error saving host to SharedPreferences: $e');
    }
  }

  /// Clears stored preference to restore default detection.
  static Future<void> resetHost() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(prefsKey);
      _currentHost = fallbackLanHost;
    } catch (e) {
      debugPrint('[HostResolver] Error resetting host: $e');
    }
  }

  /// Tests TCP reachability to a target port (e.g. 8085 for Firestore or 3000 for Next.js).
  static Future<bool> testReachability(String host, {int port = 8085, Duration timeout = const Duration(milliseconds: 900)}) async {
    if (Platform.environment.containsKey('FLUTTER_TEST')) {
      return true;
    }

    try {
      final socket = await Socket.connect(host, port, timeout: timeout);
      socket.destroy();
      return true;
    } catch (_) {
      return false;
    }
  }
}
