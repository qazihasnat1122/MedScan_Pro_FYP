import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'medbot_theme_tokens.dart';

/// Animated 3-dot clinical typing indicator for MedBot.
///
/// Features:
/// - 3 sequentially pulsing & bouncing teal dots.
/// - Cycle period: 1200ms with sinusoidal bounce curves.
/// - Responsive to theme tokens (light/dark mode).
/// - Respects reduced-motion settings and automated test bindings.
class MedBotTypingIndicator extends StatefulWidget {
  final String statusText;

  const MedBotTypingIndicator({
    super.key,
    this.statusText = 'MedBot is formulating response...',
  });

  @override
  State<MedBotTypingIndicator> createState() => _MedBotTypingIndicatorState();
}

class _MedBotTypingIndicatorState extends State<MedBotTypingIndicator>
    with SingleTickerProviderStateMixin, WidgetsBindingObserver {
  late final AnimationController _controller;
  bool _animationsDisabled = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);

    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1200),
    );

    final isTest = WidgetsBinding.instance.runtimeType
        .toString()
        .contains('TestWidgetsFlutterBinding');
    if (!isTest) {
      _controller.repeat();
    } else {
      _controller.forward();
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _animationsDisabled = MediaQuery.of(context).disableAnimations;
    if (_animationsDisabled) {
      _controller.stop();
    } else if (!_controller.isAnimating) {
      final isTest = WidgetsBinding.instance.runtimeType
          .toString()
          .contains('TestWidgetsFlutterBinding');
      if (!isTest) {
        _controller.repeat();
      }
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (!mounted) return;
    if (state == AppLifecycleState.resumed) {
      if (!_animationsDisabled && !_controller.isAnimating) {
        final isTest = WidgetsBinding.instance.runtimeType
            .toString()
            .contains('TestWidgetsFlutterBinding');
        if (!isTest) {
          _controller.repeat();
        }
      }
    } else {
      if (_controller.isAnimating) {
        _controller.stop();
      }
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final tokens = MedBotThemeTokens.of(context);
    final isReducedMotion = MediaQuery.of(context).disableAnimations;

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Align(
        alignment: Alignment.centerLeft,
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          decoration: BoxDecoration(
            color: tokens.assistantBubble,
            borderRadius: BorderRadius.circular(16).copyWith(
              bottomLeft: const Radius.circular(4),
            ),
            border: Border.all(color: tokens.cardBorder, width: 1),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.04),
                blurRadius: 8,
                offset: const Offset(0, 2),
              ),
            ],
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              // 3 Animated Teal Dots
              AnimatedBuilder(
                animation: _controller,
                builder: (context, child) {
                  return Row(
                    mainAxisSize: MainAxisSize.min,
                    children: List.generate(3, (index) {
                      final delay = index * 0.22;
                      final t = (_controller.value - delay) % 1.0;
                      // Sine wave for bounce and scale
                      final bounce = isReducedMotion
                          ? 0.0
                          : math.sin(t * math.pi * 2).clamp(-1.0, 1.0);
                      final offsetY = bounce < 0 ? bounce * 3.5 : 0.0;
                      final scale = 0.8 + (bounce < 0 ? -bounce * 0.35 : 0.0);

                      return Container(
                        margin: const EdgeInsets.symmetric(horizontal: 2.5),
                        child: Transform.translate(
                          offset: Offset(0, offsetY),
                          child: Transform.scale(
                            scale: scale,
                            child: Container(
                              width: 7,
                              height: 7,
                              decoration: BoxDecoration(
                                color: tokens.tealAccent,
                                shape: BoxShape.circle,
                              ),
                            ),
                          ),
                        ),
                      );
                    }),
                  );
                },
              ),
              const SizedBox(width: 10),
              Flexible(
                child: Text(
                  widget.statusText,
                  style: TextStyle(
                    fontSize: 12.5,
                    color: tokens.secondaryText,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
