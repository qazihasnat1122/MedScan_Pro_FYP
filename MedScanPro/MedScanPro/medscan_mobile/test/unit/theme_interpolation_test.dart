import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/core/theme/app_theme.dart';

void main() {
  test('ThemeData.lerp does not throw Failed to interpolate TextStyles', () {
    final light = AppTheme.lightTheme;
    final dark = AppTheme.darkTheme;

    // Test multiple interpolation steps
    for (double t = 0.0; t <= 1.0; t += 0.1) {
      final interpolated = ThemeData.lerp(light, dark, t);
      expect(interpolated, isNotNull);
    }
  });
}
