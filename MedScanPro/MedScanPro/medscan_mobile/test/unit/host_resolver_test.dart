import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:medscan_mobile/services/host_resolver.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  group('HostResolver Unit Tests', () {
    test('1. Resolves default host cleanly in test environment', () async {
      final host = await HostResolver.resolveHost();
      expect(host, isNotEmpty);
      expect(HostResolver.currentHost, isNotEmpty);
    });

    test('2. Saves and persists custom host to SharedPreferences', () async {
      await HostResolver.saveHost('192.168.1.150');
      expect(HostResolver.currentHost, equals('192.168.1.150'));

      final prefs = await SharedPreferences.getInstance();
      expect(prefs.getString(HostResolver.prefsKey), equals('192.168.1.150'));
    });

    test('3. Cleans protocol and port prefixes on save', () async {
      await HostResolver.saveHost('http://192.168.137.1:3000/api');
      expect(HostResolver.currentHost, equals('192.168.137.1'));
    });

    test('4. Dynamic API endpoints reflect the current host', () async {
      await HostResolver.saveHost('192.168.43.20');
      expect(
        HostResolver.prescriptionEndpoint,
        equals('http://192.168.43.20:3000/api/prescriptions/extract'),
      );
      expect(
        HostResolver.chatEndpoint,
        equals('http://192.168.43.20:3000/api/medbot/chat'),
      );
    });

    test('5. Reset restores fallback default', () async {
      await HostResolver.saveHost('10.0.0.5');
      await HostResolver.resetHost();
      final prefs = await SharedPreferences.getInstance();
      expect(prefs.containsKey(HostResolver.prefsKey), isFalse);
    });
  });
}
