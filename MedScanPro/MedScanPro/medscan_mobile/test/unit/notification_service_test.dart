import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/services/notification_service.dart';
import 'package:timezone/timezone.dart' as tz;

void main() {
  group('NotificationService Deterministic ID Tests', () {
    test('Produces identical 31-bit positive hash for identical input regardless of case or whitespace', () {
      final id1 = NotificationService.deterministicReminderId(
        userId: 'user_123',
        medicineName: 'Panadol Extra',
        timeSlot: '08:00 AM',
      );
      final id2 = NotificationService.deterministicReminderId(
        userId: ' USER_123 ',
        medicineName: 'panadol extra',
        timeSlot: '08:00 am',
      );

      expect(id1, equals(id2));
      expect(id1, isPositive);
      expect(id1 <= 0x7fffffff, isTrue);
    });

    test('Produces distinct IDs for different medicines or different timeslots', () {
      final idMorning = NotificationService.deterministicReminderId(
        userId: 'user_123',
        medicineName: 'Panadol',
        timeSlot: '08:00 AM',
      );
      final idNight = NotificationService.deterministicReminderId(
        userId: 'user_123',
        medicineName: 'Panadol',
        timeSlot: '08:00 PM',
      );
      final idBrufen = NotificationService.deterministicReminderId(
        userId: 'user_123',
        medicineName: 'Brufen',
        timeSlot: '08:00 AM',
      );

      expect(idMorning, isNot(equals(idNight)));
      expect(idMorning, isNot(equals(idBrufen)));
    });
  });

  group('NotificationService Timezone Initialization', () {
    test('configureLocalTimeZone initializes tz database and sets tz.local', () {
      NotificationService.configureLocalTimeZone();
      expect(tz.local, isNotNull);
      final now = tz.TZDateTime.now(tz.local);
      expect(now.year, greaterThanOrEqualTo(2024));
    });
  });

  group('NotificationService Testable Scheduling & Lifecycle', () {
    test('Schedules reminder via testable override and tracks IDs', () async {
      final scheduledIds = <int>[];
      final service = NotificationService.testable(
        permissionRequester: () async => true,
        scheduleOverride: (id, title, body, scheduledTime) async {
          scheduledIds.add(id);
          return true;
        },
      );

      final ok = await service.scheduleReminder(
        1001,
        'Test Med',
        'Time for dose',
        DateTime.now().add(const Duration(hours: 2)),
        matchDateTimeComponents: DateTimeComponents.time,
      );

      expect(ok, isTrue);
      expect(scheduledIds, contains(1001));
      expect(service.scheduledNotificationIds, contains(1001));

      await service.cancelReminder(1001);
      expect(service.scheduledNotificationIds.contains(1001), isFalse);
    });

    test('Returns false when permission requester denies access', () async {
      final service = NotificationService.testable(
        permissionRequester: () async => false,
        scheduleOverride: (id, title, body, scheduledTime) async => true,
      );

      final ok = await service.scheduleReminder(
        1002,
        'Denied Med',
        'Time for dose',
        DateTime.now().add(const Duration(hours: 1)),
      );

      expect(ok, isFalse);
      expect(service.scheduledNotificationIds.contains(1002), isFalse);
    });

    test('cancelAllReminders clears scheduled notification set', () async {
      final service = NotificationService.testable(
        permissionRequester: () async => true,
        scheduleOverride: (id, title, body, scheduledTime) async => true,
      );

      await service.scheduleReminder(101, 'Med A', 'Dose A', DateTime.now().add(const Duration(hours: 1)));
      await service.scheduleReminder(102, 'Med B', 'Dose B', DateTime.now().add(const Duration(hours: 2)));
      expect(service.scheduledNotificationIds.length, equals(2));

      await service.cancelAllReminders();
      expect(service.scheduledNotificationIds, isEmpty);
    });
  });
}
