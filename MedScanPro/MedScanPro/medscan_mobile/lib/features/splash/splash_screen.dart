import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/routing/app_router.dart';

/// Design B — Modern Medical Gradient Splash Screen
/// Features a teal-to-turquoise gradient, authentic 3D pill logo,
/// two-tone "MedScan Pro" branding, molecular hexagonal networks,
/// bottom double organic wave, and illuminated medical shield with orbital ring.
class SplashScreen extends ConsumerStatefulWidget {
  const SplashScreen({super.key});

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen> {
  Timer? _brandingTimer;

  @override
  void initState() {
    super.initState();
    // Start minimum branding timer only when the splash widget is actively mounted on screen
    _brandingTimer = Timer(const Duration(milliseconds: 1500), () {
      if (mounted) {
        ref.read(splashCompletedProvider.notifier).complete();
      }
    });
  }

  @override
  void dispose() {
    _brandingTimer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final mediaQuery = MediaQuery.of(context);
    final screenHeight = mediaQuery.size.height;
    final screenWidth = mediaQuery.size.width;

    // Responsive scaling based on viewport height and width
    final isCompact = screenHeight < 700 || screenWidth < 360;
    final logoSize = isCompact ? 132.0 : 152.0;

    return Scaffold(
      backgroundColor: const Color(0xFF075A70),
      body: Stack(
        children: [
          // 1. Premium Medical Teal-to-Turquoise Background Gradient
          Positioned.fill(
            child: Container(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Color(0xFF054C60), // Deep clinical teal
                    Color(0xFF07667B), // Rich brand teal
                    Color(0xFF088294), // Vibrant cyan-teal
                    Color(0xFF08A2B2), // Bright medical turquoise
                  ],
                  stops: [0.0, 0.35, 0.70, 1.0],
                ),
              ),
            ),
          ),

          // 2. Subtle Molecular Hexagon Lattice in Top-Right
          Positioned(
            top: 0,
            right: 0,
            width: screenWidth * 0.55,
            height: screenHeight * 0.32,
            child: const CustomPaint(
              painter: _TopRightMolecularPainter(),
            ),
          ),

          // 3. Elegant Curved Turquoise-and-White Wave at the Bottom
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            height: screenHeight * 0.28,
            child: const CustomPaint(
              painter: _BottomWavePainter(),
            ),
          ),

          // 4. Faint Molecular Graphics in Lower White Section
          Positioned(
            right: 12,
            bottom: 16,
            width: screenWidth * 0.45,
            height: screenHeight * 0.20,
            child: const CustomPaint(
              painter: _BottomRightMolecularPainter(),
            ),
          ),

          // 5. Medical Shield with White Cross & Orbital Ring in Bottom-Left
          Positioned(
            left: screenWidth * 0.12,
            bottom: screenHeight * 0.055,
            child: const _MedicalShieldWithOrbit(),
          ),

          // 6. Foreground Centered Content: Logo, Title, Subtitle, and Loader
          Positioned.fill(
            child: SafeArea(
              child: Center(
                child: SingleChildScrollView(
                  physics: const ClampingScrollPhysics(),
                  padding: EdgeInsets.symmetric(
                    horizontal: 24.0,
                    vertical: isCompact ? 16.0 : 28.0,
                  ),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      SizedBox(height: isCompact ? 12 : 24),

                      // Authentic 3D Pill/Scanner MedScan Pro Logo
                      Container(
                        width: logoSize,
                        height: logoSize,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(32),
                          boxShadow: [
                            BoxShadow(
                              color: const Color(0xFF03333F).withValues(alpha: 0.45),
                              blurRadius: 28,
                              offset: const Offset(0, 12),
                            ),
                            BoxShadow(
                              color: const Color(0xFF38E1E5).withValues(alpha: 0.28),
                              blurRadius: 18,
                              spreadRadius: 2,
                            ),
                          ],
                        ),
                        clipBehavior: Clip.antiAlias,
                        child: Image.asset(
                          'assets/images/splash_logo.png',
                          width: logoSize,
                          height: logoSize,
                          fit: BoxFit.contain,
                          errorBuilder: (context, error, stackTrace) => Image.asset(
                            'assets/images/app_logo.png',
                            width: logoSize,
                            height: logoSize,
                            fit: BoxFit.contain,
                          ),
                        ),
                      ),
                      SizedBox(height: isCompact ? 24 : 32),

                      // Large Bold Title: "MedScan" (White) + "Pro" (Bright Aqua)
                      RichText(
                        textAlign: TextAlign.center,
                        text: TextSpan(
                          children: [
                            TextSpan(
                              text: 'MedScan ',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: isCompact ? 28 : 34,
                                fontWeight: FontWeight.w800,
                                letterSpacing: 0.4,
                              ),
                            ),
                            TextSpan(
                              text: 'Pro',
                              style: TextStyle(
                                color: const Color(0xFF38E1E5), // Bright vibrant aqua
                                fontSize: isCompact ? 28 : 34,
                                fontWeight: FontWeight.w800,
                                letterSpacing: 0.4,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 10),

                      // Clean Subtitle
                      Text(
                        'Medicine Verification & Health Tracking',
                        style: TextStyle(
                          color: Colors.white.withValues(alpha: 0.95),
                          fontSize: isCompact ? 13.5 : 15.0,
                          fontWeight: FontWeight.w500,
                          letterSpacing: 0.25,
                        ),
                        textAlign: TextAlign.center,
                      ),
                      SizedBox(height: isCompact ? 32 : 44),

                      // Subtle White-and-Teal Loading Indicator
                      Container(
                        width: 32,
                        height: 32,
                        padding: const EdgeInsets.all(2),
                        child: const CircularProgressIndicator(
                          valueColor: AlwaysStoppedAnimation<Color>(Color(0xFF38E1E5)),
                          backgroundColor: Colors.white24,
                          strokeWidth: 3.0,
                        ),
                      ),

                      // Generous bottom clearance above wave decorations
                      SizedBox(height: isCompact ? 80 : 110),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Paints the subtle interconnected molecular/hexagonal benzene rings in the top-right
class _TopRightMolecularPainter extends CustomPainter {
  const _TopRightMolecularPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final linePaint = Paint()
      ..color = const Color(0xFF38E1E5).withValues(alpha: 0.38)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6;

    final dotPaint = Paint()
      ..color = const Color(0xFF38E1E5).withValues(alpha: 0.55)
      ..style = PaintingStyle.fill;

    // Hexagon center offsets in top-right
    const r = 26.0;
    final centers = [
      Offset(size.width * 0.72, size.height * 0.36),
      Offset(size.width * 0.46, size.height * 0.50),
      Offset(size.width * 0.72, size.height * 0.64),
      Offset(size.width * 0.98, size.height * 0.50),
    ];

    final drawnVertices = <Offset>[];

    for (final c in centers) {
      final path = Path();
      for (int i = 0; i < 6; i++) {
        final angle = (60.0 * i - 30.0) * math.pi / 180.0;
        final point = Offset(c.dx + r * math.cos(angle), c.dy + r * math.sin(angle));
        drawnVertices.add(point);
        if (i == 0) {
          path.moveTo(point.dx, point.dy);
        } else {
          path.lineTo(point.dx, point.dy);
        }
      }
      path.close();
      canvas.drawPath(path, linePaint);
    }

    // Draw small molecular joint nodes at vertices
    for (final v in drawnVertices) {
      canvas.drawCircle(v, 2.2, dotPaint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Paints the elegant curved turquoise and white waves across the lower section
class _BottomWavePainter extends CustomPainter {
  const _BottomWavePainter();

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    // 1. Vibrant Turquoise Under-Wave
    final turquoisePaint = Paint()
      ..color = const Color(0xFF13C4D3)
      ..style = PaintingStyle.fill;

    final turquoisePath = Path()
      ..moveTo(0, h * 0.16)
      ..cubicTo(w * 0.30, h * 0.04, w * 0.62, h * 0.38, w, h * 0.18)
      ..lineTo(w, h)
      ..lineTo(0, h)
      ..close();

    canvas.drawPath(turquoisePath, turquoisePaint);

    // 2. Crisp Clean White Main Wave
    final whitePaint = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.fill;

    final whitePath = Path()
      ..moveTo(0, h * 0.32)
      ..cubicTo(w * 0.28, h * 0.18, w * 0.64, h * 0.46, w, h * 0.26)
      ..lineTo(w, h)
      ..lineTo(0, h)
      ..close();

    canvas.drawPath(whitePath, whitePaint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Paints the faint molecular graphics in the lower white section
class _BottomRightMolecularPainter extends CustomPainter {
  const _BottomRightMolecularPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final linePaint = Paint()
      ..color = const Color(0xFF087F8C).withValues(alpha: 0.20)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.3;

    final dotPaint = Paint()
      ..color = const Color(0xFF16B8A6).withValues(alpha: 0.30)
      ..style = PaintingStyle.fill;

    const r = 20.0;
    final centers = [
      Offset(size.width * 0.75, size.height * 0.60),
      Offset(size.width * 0.48, size.height * 0.74),
      Offset(size.width * 0.21, size.height * 0.60),
    ];

    final drawnVertices = <Offset>[];

    for (final c in centers) {
      final path = Path();
      for (int i = 0; i < 6; i++) {
        final angle = (60.0 * i - 30.0) * math.pi / 180.0;
        final point = Offset(c.dx + r * math.cos(angle), c.dy + r * math.sin(angle));
        drawnVertices.add(point);
        if (i == 0) {
          path.moveTo(point.dx, point.dy);
        } else {
          path.lineTo(point.dx, point.dy);
        }
      }
      path.close();
      canvas.drawPath(path, linePaint);
    }

    for (final v in drawnVertices) {
      canvas.drawCircle(v, 1.8, dotPaint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Medical shield with white cross & luminous cyan orbital ring
class _MedicalShieldWithOrbit extends StatelessWidget {
  const _MedicalShieldWithOrbit();

  @override
  Widget build(BuildContext context) {
    return const SizedBox(
      width: 90,
      height: 90,
      child: CustomPaint(
        painter: _ShieldAndOrbitPainter(),
      ),
    );
  }
}

class _ShieldAndOrbitPainter extends CustomPainter {
  const _ShieldAndOrbitPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width * 0.48, size.height * 0.52);

    // 1. Back section of the glowing orbital ring
    final orbitPaint = Paint()
      ..color = const Color(0xFF38E6ED)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3.0;

    canvas.save();
    canvas.translate(center.dx, center.dy);
    canvas.rotate(-18.0 * math.pi / 180.0);
    // Draw back arc of ellipse
    final orbitRect = Rect.fromCenter(
      center: Offset.zero,
      width: 82,
      height: 26,
    );
    canvas.drawArc(orbitRect, math.pi, math.pi, false, orbitPaint);
    canvas.restore();

    // 2. Shield Body
    final shieldWidth = 46.0;
    final shieldHeight = 56.0;
    final shieldLeft = center.dx - shieldWidth / 2;
    final shieldTop = center.dy - shieldHeight / 2;

    final shieldPath = Path();
    shieldPath.moveTo(shieldLeft, shieldTop + 8);
    // Top slight dip/arch
    shieldPath.quadraticBezierTo(
      center.dx, shieldTop + 2,
      shieldLeft + shieldWidth, shieldTop + 8,
    );
    // Right side straight then curve to bottom tip
    shieldPath.lineTo(shieldLeft + shieldWidth, shieldTop + shieldHeight * 0.55);
    shieldPath.quadraticBezierTo(
      shieldLeft + shieldWidth, shieldTop + shieldHeight * 0.82,
      center.dx, shieldTop + shieldHeight,
    );
    // Left curve from bottom tip up
    shieldPath.quadraticBezierTo(
      shieldLeft, shieldTop + shieldHeight * 0.82,
      shieldLeft, shieldTop + shieldHeight * 0.55,
    );
    shieldPath.close();

    // Fill shield with vibrant medical cyan gradient
    final shieldGradient = const LinearGradient(
      begin: Alignment.topLeft,
      end: Alignment.bottomRight,
      colors: [
        Color(0xFF22D6E6),
        Color(0xFF09A0B2),
      ],
    ).createShader(Rect.fromLTWH(shieldLeft, shieldTop, shieldWidth, shieldHeight));

    final shieldFillPaint = Paint()
      ..shader = shieldGradient
      ..style = PaintingStyle.fill;

    // Draw shadow
    canvas.drawShadow(shieldPath, const Color(0xFF075A70), 8.0, false);
    canvas.drawPath(shieldPath, shieldFillPaint);

    // Draw white border
    final shieldBorderPaint = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.2;
    canvas.drawPath(shieldPath, shieldBorderPaint);

    // 3. Crisp Medical White Cross inside Shield
    final crossPaint = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.fill;

    const crossArm = 6.0;
    const crossLen = 20.0;
    final crossCenterY = center.dy - 1.0;

    // Vertical bar
    final vBar = RRect.fromRectAndRadius(
      Rect.fromCenter(center: Offset(center.dx, crossCenterY), width: crossArm, height: crossLen),
      const Radius.circular(1.5),
    );
    // Horizontal bar
    final hBar = RRect.fromRectAndRadius(
      Rect.fromCenter(center: Offset(center.dx, crossCenterY), width: crossLen, height: crossArm),
      const Radius.circular(1.5),
    );

    canvas.drawRRect(vBar, crossPaint);
    canvas.drawRRect(hBar, crossPaint);

    // 4. Front section of the glowing orbital ring (passes over front of shield)
    canvas.save();
    canvas.translate(center.dx, center.dy);
    canvas.rotate(-18.0 * math.pi / 180.0);
    canvas.drawArc(orbitRect, 0, math.pi, false, orbitPaint);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
