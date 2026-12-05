import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/core/theme/app_theme.dart';

void main() {
  testWidgets('Switching theme between light and dark does not throw Failed to interpolate TextStyles',
      (WidgetTester tester) async {
    ThemeMode currentTheme = ThemeMode.light;

    await tester.pumpWidget(
      StatefulBuilder(
        builder: (context, setState) {
          return MaterialApp(
            theme: AppTheme.lightTheme,
            darkTheme: AppTheme.darkTheme,
            themeMode: currentTheme,
            home: Scaffold(
              appBar: AppBar(title: const Text('Title')),
              bottomNavigationBar: BottomNavigationBar(
                items: const [
                  BottomNavigationBarItem(icon: Icon(Icons.home), label: 'Home'),
                  BottomNavigationBarItem(icon: Icon(Icons.person), label: 'Profile'),
                ],
              ),
              body: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  ElevatedButton(
                    key: const Key('switch_button'),
                    onPressed: () {
                      setState(() {
                        currentTheme = currentTheme == ThemeMode.light
                            ? ThemeMode.dark
                            : ThemeMode.light;
                      });
                    },
                    child: const Text('Toggle Theme'),
                  ),
                  const Text('Some Text'),
                  TextButton(
                    onPressed: () {},
                    child: const Text('TextButton'),
                  ),
                  ElevatedButton(
                    onPressed: () {},
                    child: const Text('ElevatedButton'),
                  ),
                  OutlinedButton(
                    onPressed: () {},
                    child: const Text('OutlinedButton'),
                  ),
                  const TextField(
                    decoration: InputDecoration(
                      labelText: 'Label',
                      hintText: 'Hint',
                    ),
                  ),
                  CupertinoSlidingSegmentedControl<int>(
                    groupValue: 0,
                    children: const {
                      0: Text('A'),
                      1: Text('B'),
                    },
                    onValueChanged: (_) {},
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );

    // Initial pump
    await tester.pumpAndSettle();

    // Tap switch button to Dark
    await tester.tap(find.byKey(const Key('switch_button')));

    // Pump frames to animate theme transition (this is where AnimatedTheme lerps)
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 50));
    await tester.pump(const Duration(milliseconds: 100));
    await tester.pumpAndSettle();

    // Verify dark theme is applied without crash
    expect(find.text('Toggle Theme'), findsOneWidget);

    // Tap again to switch back to Light
    await tester.tap(find.byKey(const Key('switch_button')));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 50));
    await tester.pump(const Duration(milliseconds: 100));
    await tester.pumpAndSettle();

    // Verify light theme is restored without crash
    expect(find.text('Toggle Theme'), findsOneWidget);
  });
}
