import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_storage/firebase_storage.dart';
import 'package:flutter/foundation.dart';
import 'core/theme/theme.dart';
import 'core/routing/app_router.dart';
import 'firebase_options.dart';

import 'core/localization/app_strings.dart';
import 'providers/app_settings_providers.dart';
import 'services/notification_service.dart';
import 'services/host_resolver.dart';

export 'features/splash/splash_screen.dart';

const bool _useEmulatorDefine = bool.fromEnvironment('USE_FIREBASE_EMULATOR', defaultValue: false);
const int _authPort = int.fromEnvironment('AUTH_EMULATOR_PORT', defaultValue: 9099);
const int _firestorePort = int.fromEnvironment('FIRESTORE_EMULATOR_PORT', defaultValue: 8085);
const int _storagePort = int.fromEnvironment('STORAGE_EMULATOR_PORT', defaultValue: 9199);

/// Emulator is mandatory in debug mode to prevent accidental production writes,
/// or when explicitly enabled via --dart-define=USE_FIREBASE_EMULATOR=true.
bool get _isEmulatorActive => kDebugMode || _useEmulatorDefine;

Future<String> _resolveEmulatorHost() async {
  return await HostResolver.resolveHost();
}

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Set transparent system status bar with dark icons initially
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
    ),
  );

  try {
    final options = DefaultFirebaseOptions.currentPlatform;

    // Fail-closed guard: debug builds must strictly use demo-medscan-local
    if (kDebugMode && options.projectId != 'demo-medscan-local') {
      throw StateError(
        '[MedScan Safety Guard] Debug build detected non-local projectId "${options.projectId}". '
        'Debug builds must use "demo-medscan-local" to prevent production writes.',
      );
    }

    await Firebase.initializeApp(
      options: options,
    );

    if (_isEmulatorActive) {
      final host = await _resolveEmulatorHost();

      // Configure emulators BEFORE any auth, firestore, or storage calls
      await FirebaseAuth.instance.useAuthEmulator(host, HostResolver.authPort);
      FirebaseFirestore.instance.useFirestoreEmulator(host, HostResolver.firestorePort);
      await FirebaseStorage.instance.useStorageEmulator(host, HostResolver.storagePort);

      if (kDebugMode) {
        final currentApp = Firebase.app();
        debugPrint('===============================================================');
        debugPrint('[MedScan Debug] FIREBASE LOCAL EMULATOR CONFIGURATION ACTIVE');
        debugPrint('[MedScan Debug] Effective Project ID : ${currentApp.options.projectId}');
        debugPrint('[MedScan Debug] Emulator Host        : $host');
        debugPrint('[MedScan Debug] Auth Port            : $_authPort');
        debugPrint('[MedScan Debug] Firestore Port       : $_firestorePort');
        debugPrint('[MedScan Debug] Storage Port         : $_storagePort');
        debugPrint('===============================================================');
      }
    }

    FirebaseFirestore.instance.settings = const Settings(
      persistenceEnabled: true,
      cacheSizeBytes: Settings.CACHE_SIZE_UNLIMITED,
    );
  } catch (e, stack) {
    debugPrint('[MedScan Safety Error] Fatal Firebase initialization error: $e\n$stack');
    if (kDebugMode) {
      // Fail closed: render blocking safety screen and do NOT enter main app flow
      runApp(MaterialApp(
        debugShowCheckedModeBanner: false,
        home: Scaffold(
          backgroundColor: const Color(0xFFFEF2F2),
          body: Center(
            child: Padding(
              padding: const EdgeInsets.all(24.0),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.shield_outlined, size: 64, color: Color(0xFFDC2626)),
                  const SizedBox(height: 16),
                  const Text(
                    'Firebase Emulator Safety Guard',
                    style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold, color: Color(0xFF991B1B)),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 12),
                  Text(
                    e.toString(),
                    style: const TextStyle(fontSize: 13, color: Color(0xFF7F1D1D)),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 20),
                  const Text(
                    'Pass --dart-define=FIREBASE_EMULATOR_HOST=<laptop_ip> to flutter run.',
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFFB91C1C)),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
          ),
        ),
      ));
      return;
    }
  }

  // Initialize medicine dose alarm & notifications
  try {
    await NotificationService().init();
  } catch (e) {
    debugPrint('NotificationService initialization warning: $e');
  }

  runApp(const ProviderScope(child: MedScanMobileApp()));
}

class MedScanMobileApp extends ConsumerWidget {
  const MedScanMobileApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(appRouterProvider);
    final themeMode = ref.watch(themeModeProvider);
    final lang = ref.watch(languageProvider);
    final strings = ref.watch(appStringsProvider);

    return MaterialApp.router(
      title: strings.appTitle,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: themeMode,
      locale: lang == AppLanguage.ur
          ? const Locale('ur', 'PK')
          : const Locale('en', 'US'),
      supportedLocales: const [
        Locale('en', 'US'),
        Locale('ur', 'PK'),
      ],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      routerConfig: router,
      debugShowCheckedModeBanner: false,
    );
  }
}
