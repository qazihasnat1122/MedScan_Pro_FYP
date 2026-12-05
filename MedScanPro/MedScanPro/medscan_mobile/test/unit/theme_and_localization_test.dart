import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:medscan_mobile/core/theme/app_theme.dart';
import 'package:medscan_mobile/core/localization/app_strings.dart';
import 'package:medscan_mobile/providers/app_settings_providers.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  group('AppStrings Localization Tests', () {
    test('AppStrings provides correct translations in English', () {
      final strings = AppStrings(AppLanguage.en);
      expect(strings.isUrdu, isFalse);
      expect(strings.appTitle, 'MedScan Pro');
      expect(strings.navHome, 'Dashboard');
      expect(strings.navMedicines, 'Medicines');
      expect(strings.navScan, 'Scan');
      expect(strings.save, 'Save');
      expect(strings.cancel, 'Cancel');
      expect(strings.delete, 'Delete');
      expect(strings.myMedicines, 'My Medicines');
      expect(strings.sectionMedicines, 'MEDICINES');
      expect(strings.safetyAlerts, 'Safety Alerts & Recalls');
      expect(strings.emergencyProfile, 'Emergency Profile');
      expect(strings.signOut, 'Sign Out');
    });

    test('AppStrings provides correct translations in Urdu', () {
      final strings = AppStrings(AppLanguage.ur);
      expect(strings.isUrdu, isTrue);
      expect(strings.appTitle, 'میڈ اسکین پرو');
      expect(strings.navHome, 'ڈیش بورڈ');
      expect(strings.navMedicines, 'دوائیاں');
      expect(strings.navScan, 'اسکین');
      expect(strings.save, 'محفوظ کریں');
      expect(strings.cancel, 'منسوخ کریں');
      expect(strings.delete, 'حذف کریں');
      expect(strings.myMedicines, 'میری دوائیں');
      expect(strings.sectionMedicines, 'ادویات');
      expect(strings.safetyAlerts, 'حفاظتی انتباہات اور نوٹس');
      expect(strings.emergencyProfile, 'ہنگامی طبی پروفائل');
      expect(strings.signOut, 'لاگ آؤٹ');
    });

    test('Authoritative database entities are preserved and formatted correctly', () {
      final stringsUrdu = AppStrings(AppLanguage.ur);
      final stringsEn = AppStrings(AppLanguage.en);

      expect(stringsUrdu.deleteMedicationTitle('Panadol 500mg'), 'کیا Panadol 500mg کو حذف کرنا ہے؟');
      expect(stringsEn.deleteMedicationTitle('Panadol 500mg'), 'Delete Panadol 500mg?');

      expect(stringsUrdu.doseConfirmedFor('Augmentin 625mg'), 'Augmentin 625mg کی خوراک کی تصدیق ہو گئی!');
      expect(stringsEn.doseConfirmedFor('Augmentin 625mg'), 'Dose confirmed for Augmentin 625mg!');
    });
  });

  group('Theme Lerp & Component Interpolation Tests', () {
    test('ThemeData.lerp interpolates between light and dark themes at all fractions', () {
      final light = AppTheme.lightTheme;
      final dark = AppTheme.darkTheme;

      for (double t = 0.0; t <= 1.0; t += 0.05) {
        final lerped = ThemeData.lerp(light, dark, t);
        expect(lerped, isNotNull);
        expect(lerped.brightness, t < 0.5 ? Brightness.light : Brightness.dark);
      }
    });

    testWidgets('AnimatedTheme transition between Light and Dark mode renders without TextStyle interpolation exception',
        (WidgetTester tester) async {
      ThemeMode currentMode = ThemeMode.light;

      await tester.pumpWidget(
        StatefulBuilder(
          builder: (context, setState) {
            return MaterialApp(
              theme: AppTheme.lightTheme,
              darkTheme: AppTheme.darkTheme,
              themeMode: currentMode,
              home: Scaffold(
                appBar: AppBar(title: const Text('MedScan Pro Test')),
                bottomNavigationBar: BottomNavigationBar(
                  items: const [
                    BottomNavigationBarItem(icon: Icon(Icons.home), label: 'Home'),
                    BottomNavigationBarItem(icon: Icon(Icons.person), label: 'Profile'),
                  ],
                ),
                body: SingleChildScrollView(
                  child: Column(
                    children: [
                      ElevatedButton(
                        key: const Key('toggle_theme'),
                        onPressed: () {
                          setState(() {
                            currentMode = currentMode == ThemeMode.light
                                ? ThemeMode.dark
                                : ThemeMode.light;
                          });
                        },
                        child: const Text('Toggle Theme'),
                      ),
                      TextButton(
                        onPressed: () {},
                        child: const Text('TextButton Item'),
                      ),
                      OutlinedButton(
                        onPressed: () {},
                        child: const Text('OutlinedButton Item'),
                      ),
                      const TextField(
                        decoration: InputDecoration(
                          labelText: 'Medicine Name',
                          hintText: 'e.g. Panadol',
                        ),
                      ),
                      const Card(
                        child: Padding(
                          padding: EdgeInsets.all(16),
                          child: Text('Card Content'),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        ),
      );

      await tester.pumpAndSettle();

      // Switch to Dark Theme
      await tester.tap(find.byKey(const Key('toggle_theme')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 50));
      await tester.pump(const Duration(milliseconds: 100));
      await tester.pumpAndSettle();

      // Verify Dark mode rendered without error
      expect(find.text('MedScan Pro Test'), findsOneWidget);

      // Switch back to Light Theme
      await tester.tap(find.byKey(const Key('toggle_theme')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 50));
      await tester.pump(const Duration(milliseconds: 100));
      await tester.pumpAndSettle();

      // Verify Light mode rendered without error
      expect(find.text('MedScan Pro Test'), findsOneWidget);
    });
  });

  group('Persistence & Provider Tests', () {
    setUp(() {
      SharedPreferences.setMockInitialValues({});
    });

    test('ThemeModeNotifier persists selection to SharedPreferences', () async {
      SharedPreferences.setMockInitialValues({});
      final container = ProviderContainer();
      addTearDown(container.dispose);

      expect(container.read(themeModeProvider), ThemeMode.light);

      await container.read(themeModeProvider.notifier).setTheme(ThemeMode.dark);
      expect(container.read(themeModeProvider), ThemeMode.dark);

      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getString('medscan_theme_mode'), 'dark');
    });

    test('LanguageNotifier persists selection to SharedPreferences', () async {
      SharedPreferences.setMockInitialValues({});
      final container = ProviderContainer();
      addTearDown(container.dispose);

      expect(container.read(languageProvider), AppLanguage.en);

      await container.read(languageProvider.notifier).setLanguage(AppLanguage.ur);
      expect(container.read(languageProvider), AppLanguage.ur);

      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getString('medscan_language'), 'ur');

      // Check appStringsProvider reacts to language change
      final strings = container.read(appStringsProvider);
      expect(strings.isUrdu, isTrue);
      expect(strings.appTitle, 'میڈ اسکین پرو');
    });
  });

  group('All 4 Combinations Test (Light/Dark x English/Urdu)', () {
    for (final mode in [ThemeMode.light, ThemeMode.dark]) {
      for (final lang in [AppLanguage.en, AppLanguage.ur]) {
        testWidgets('Mounts and renders successfully in $mode with $lang',
            (WidgetTester tester) async {
          final strings = AppStrings(lang);

          await tester.pumpWidget(
            MaterialApp(
              theme: AppTheme.lightTheme,
              darkTheme: AppTheme.darkTheme,
              themeMode: mode,
              locale: lang == AppLanguage.ur
                  ? const Locale('ur', 'PK')
                  : const Locale('en', 'US'),
              home: Scaffold(
                appBar: AppBar(title: Text(strings.appTitle)),
                body: Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(strings.navHome),
                      Text(strings.myMedicines),
                      ElevatedButton(
                        onPressed: () {},
                        child: Text(strings.scanMedicine),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          );

          await tester.pumpAndSettle();
          expect(find.text(strings.appTitle), findsOneWidget);
          expect(find.text(strings.navHome), findsOneWidget);
          expect(find.text(strings.myMedicines), findsOneWidget);
          expect(find.text(strings.scanMedicine), findsOneWidget);
        });
      }
    }
  });

  group('Prescription Strings & Error Sanitization Tests', () {
    test('Prescription strings localized accurately in Urdu and English', () {
      final ur = AppStrings(AppLanguage.ur);
      final en = AppStrings(AppLanguage.en);

      expect(ur.confirmItem, 'دوا کی تصدیق کریں');
      expect(en.confirmItem, 'Confirm Item');

      expect(ur.medicineNameCannotBeEmpty, 'دوا کا نام درج کرنا ضروری ہے');
      expect(en.medicineNameCannotBeEmpty, 'Medicine name cannot be empty.');

      expect(ur.skipReminders, 'یاد دہانیاں مقرر نہ کریں');
      expect(en.skipReminders, 'Skip Reminders');

      expect(ur.addAnotherDailyTimeSlot, 'دوا لینے کا ایک اور وقت شامل کریں');
      expect(en.addAnotherDailyTimeSlot, 'Add Another Daily Time Slot');

      expect(ur.uploadPdfDocument, 'پی ڈی ایف دستاویز اپ لوڈ کریں');
      expect(en.uploadPdfDocument, 'Upload PDF Document');

      expect(ur.extractPrescriptionWithAi, 'اے آئی کے ذریعے نسخہ پڑھیں');
      expect(en.extractPrescriptionWithAi, 'Extract Prescription with AI');
    });

    test('formatUserError sanitizes raw system exceptions cleanly', () {
      final ur = AppStrings(AppLanguage.ur);
      final en = AppStrings(AppLanguage.en);

      expect(ur.formatUserError('Exception: SocketException: OS Error 111'), 'انٹرنیٹ یا نیٹ ورک رابطہ دستیاب نہیں ہے۔');
      expect(en.formatUserError('Exception: SocketException: OS Error 111'), 'Network connection issue. Please check your internet connection.');

      expect(ur.formatUserError('FirebaseException: permission-denied'), 'رسائی کی اجازت نہیں یا سیشن ختم ہو چکا ہے۔');
      expect(en.formatUserError('FirebaseException: permission-denied'), 'Access denied or session expired. Please sign in again.');
    });

    test('AppTheme includes offline font fallback', () {
      expect(AppTheme.fontFamilyFallback, contains('Noto Sans Arabic'));
      expect(AppTheme.fontFamilyFallback, contains('Roboto'));
    });
  });
}
