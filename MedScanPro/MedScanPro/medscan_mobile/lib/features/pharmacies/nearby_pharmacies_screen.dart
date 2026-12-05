import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'dart:math' as math;
import '../../core/theme/theme.dart';
import '../../providers/pharmacy_providers.dart';
import '../../services/location_service.dart';
import '../../providers/app_settings_providers.dart';

/// Screen 1 — Find Nearby Pharmacies
///
/// Matches the exact MedScan Pro design:
/// - Dark teal header with pill icon and MedScan Pro branding.
/// - Illustrated hero with pharmacy store building, heading, and folded map with red cross pin.
/// - "Your Location" status card with live GPS state and green checkmark badge.
/// - "Search Radius" card with distance preference chips (5 km, 10 km, 25 km) with checkmark on selected.
/// - Prominent pill-shaped "Search Pharmacies" button that directly opens Google Maps at the user's GPS coordinates.
/// - "About Results" informational card at the bottom.
class NearbyPharmaciesScreen extends ConsumerStatefulWidget {
  const NearbyPharmaciesScreen({super.key});

  @override
  ConsumerState<NearbyPharmaciesScreen> createState() =>
      _NearbyPharmaciesScreenState();
}

class _NearbyPharmaciesScreenState extends ConsumerState<NearbyPharmaciesScreen> {
  static const MethodChannel _platformChannel = MethodChannel(
    'com.medscan.pro/document_picker',
  );

  int _selectedRadiusMeters = 5000; // 5 km default matching screenshot
  bool _isDetectingLocation = false;
  DeviceCoordinates? _userCoordinates;
  DeviceLocationStatus? _locationStatus;

  final List<int> _radiusOptions = const [5000, 10000, 25000];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      _acquireGpsLocation();
    });
  }

  Future<bool> _launchUri(String uriString) async {
    try {
      final launched = await _platformChannel.invokeMethod<bool>(
        'launchExternalUri',
        {'uri': uriString},
      );
      return launched == true;
    } catch (_) {
      return false;
    }
  }

  Future<void> _acquireGpsLocation({bool forceRefresh = false}) async {
    if (_isDetectingLocation) return;

    setState(() {
      _isDetectingLocation = true;
    });

    final locationService = ref.read(deviceLocationServiceProvider);
    final result = await locationService.getCurrentDeviceLocation();

    if (!mounted) return;

    setState(() {
      _isDetectingLocation = false;
      _locationStatus = result.status;
      if (result.isSuccess && result.coordinates != null) {
        _userCoordinates = result.coordinates;
      }
    });
  }

  Future<void> _handlePermissionRequest() async {
    final locationService = ref.read(deviceLocationServiceProvider);
    if (_locationStatus == DeviceLocationStatus.serviceDisabled) {
      await locationService.openLocationSettings();
    } else if (_locationStatus ==
        DeviceLocationStatus.permissionPermanentlyDenied) {
      await locationService.openAppSettings();
    }
    await _acquireGpsLocation(forceRefresh: true);
  }

  Future<void> _onFindPharmaciesPressed() async {
    HapticFeedback.lightImpact();

    if (_userCoordinates == null) {
      if (_locationStatus == DeviceLocationStatus.serviceDisabled) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              'Please enable device GPS / Location services to proceed.',
            ),
            behavior: SnackBarBehavior.floating,
          ),
        );
      } else if (_locationStatus == DeviceLocationStatus.permissionDenied ||
          _locationStatus ==
              DeviceLocationStatus.permissionPermanentlyDenied) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text(
              'Location permission is required to find pharmacies near you.',
            ),
            behavior: SnackBarBehavior.floating,
          ),
        );
      } else {
        _acquireGpsLocation(forceRefresh: true);
      }
      return;
    }

    // Direct Google Maps launch
    final lat = _userCoordinates!.latitude.toStringAsFixed(6);
    final lon = _userCoordinates!.longitude.toStringAsFixed(6);

    // 1. Try native geo: intent first (opens installed Google Maps at coordinates with pharmacy search)
    final geoUri = 'geo:$lat,$lon?q=pharmacy';
    bool opened = await _launchUri(geoUri);

    // 2. Fallback to universal HTTPS Google Maps search URL (opens in browser or Google Maps app)
    if (!opened) {
      final zoom = _selectedRadiusMeters <= 5000
          ? '14z'
          : _selectedRadiusMeters <= 10000
              ? '13z'
              : '12z';
      final webMapsUri =
          'https://www.google.com/maps/search/pharmacy/@$lat,$lon,$zoom';
      opened = await _launchUri(webMapsUri);
    }

    // 3. Fallback to clipboard if neither can be opened
    if (!opened && mounted) {
      final coordText = '$lat, $lon';
      await Clipboard.setData(ClipboardData(text: coordText));
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'No map app or browser available. Copied coordinates ($coordText) to clipboard.',
          ),
          backgroundColor: const Color(0xFF075A70),
          behavior: SnackBarBehavior.floating,
        ),
      );
    }
  }

  void _showDataAccuracyDialog() {
    final strings = ref.read(appStringsProvider);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(strings.pharmacyDiscoverySafety),
        content: Text(
          strings.isUrdu
              ? '• حقیقی جی پی ایس کوآرڈینیٹس: تلاش آپ کے اصل مقام کے مطابق کی جاتی ہے۔\n\n'
                '• گوگل میپس انٹیگریشن: تصدیق شدہ فارمیسیوں اور میڈیکل اسٹورز کی مکمل فہرست فراہم کی جاتی ہے۔\n\n'
                '• تلاش کا فاصلہ: فاصلے کے اختیارات (5 کلومیٹر، 10 کلومیٹر، 25 کلومیٹر) آپ کی ترجیح کے مطابق ہیں۔\n\n'
                '• لائسنس اور اوقات: نقشے پر آنے والی فہرست سے دوائیوں کی موجودگی یا اوقات کار کی حتمی تصدیق نہیں ہوتی، فون کر کے تصدیق کریں۔'
              : '• Real GPS Coordinates: Searches are anchored to your real-time GPS location.\n\n'
                '• Google Maps Integration: MedScan Pro uses external Google Maps to provide verified, comprehensive pharmacy and chemist listings without relying on incomplete volunteer datasets.\n\n'
                '• Proximity Radius: Radius options (5 km, 10 km, 25 km) express your search preference. Google Maps ranks results based on road routes and live business status.\n\n'
                '• Licensing, Hours & Stock: Map listings do NOT verify DRAP licensing, real-time medicine stock, or holiday operating hours. Always call ahead to verify availability.',
          style: const TextStyle(fontSize: 13, height: 1.45),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(strings.understood),
          ),
        ],
      ),
    );
  }

  String _formatRadiusKm(int meters) => '${(meters / 1000).round()} km';

  String _formatCoordinate(double val, bool isLat) {
    final dir = isLat ? (val >= 0 ? 'N' : 'S') : (val >= 0 ? 'E' : 'W');
    return '${val.abs().toStringAsFixed(4)}° $dir';
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final cardBg = isDark ? MedScanTheme.surfaceCard : Colors.white;
    final borderColor = isDark
        ? MedScanTheme.borderSubtle
        : const Color(0xFFE2EBEB);
    final textPrimary = isDark
        ? MedScanTheme.textPrimary
        : const Color(0xFF0D3B4C);
    final textMuted = isDark
        ? MedScanTheme.textMuted
        : const Color(0xFF6B8B94);

    return Scaffold(
      backgroundColor: const Color(0xFF075A70),
      appBar: AppBar(
        backgroundColor: const Color(0xFF075A70),
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_rounded, color: Colors.white),
          onPressed: () {
            if (context.canPop()) {
              context.pop();
            } else {
              context.go('/');
            }
          },
        ),
        titleSpacing: 0,
        title: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: 0.15),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Icon(
                Icons.medication_rounded,
                color: Colors.white,
                size: 20,
              ),
            ),
            const SizedBox(width: 8),
            const Text(
              'MedScan Pro',
              style: TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 18,
                color: Colors.white,
              ),
            ),
          ],
        ),
      ),
      body: Container(
        decoration: BoxDecoration(
          color: isDark ? MedScanTheme.background : const Color(0xFFEDF6F6),
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: SafeArea(
          top: false,
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // ── 1. Hero Artwork: Store Building, Titles & Folded Map ──
                _buildHeroHeader(textPrimary: textPrimary, textMuted: textMuted),
                const SizedBox(height: 16),

                // ── 2. Your Location Card ─────────────────────────────────
                _buildLocationCard(
                  cardBg: cardBg,
                  borderColor: borderColor,
                  textPrimary: textPrimary,
                  textMuted: textMuted,
                ),
                const SizedBox(height: 12),

                // ── 3. Search Radius Card ─────────────────────────────────
                _buildRadiusCard(
                  cardBg: cardBg,
                  borderColor: borderColor,
                  textPrimary: textPrimary,
                  textMuted: textMuted,
                  isDark: isDark,
                ),
                const SizedBox(height: 18),

                // ── 4. Prominent Pill Button: Search Pharmacies ───────────
                SizedBox(
                  height: 52,
                  child: ElevatedButton(
                    key: const Key('btn_find_pharmacies'),
                    onPressed: _isDetectingLocation ? null : _onFindPharmaciesPressed,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF075A70),
                      foregroundColor: Colors.white,
                      disabledBackgroundColor:
                          const Color(0xFF075A70).withValues(alpha: 0.6),
                      disabledForegroundColor: Colors.white,
                      elevation: 2,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(26),
                      ),
                      padding: const EdgeInsets.symmetric(horizontal: 20),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        if (_isDetectingLocation)
                          const SizedBox(
                            width: 18,
                            height: 18,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: Colors.white,
                            ),
                          )
                        else
                          const Icon(Icons.search_rounded, size: 20),
                        const SizedBox(width: 8),
                        Text(
                          _isDetectingLocation
                              ? 'Acquiring GPS...'
                              : 'Search Pharmacies',
                          style: const TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 14),

                // ── 5. About Results Informational Card ───────────────────
                _buildAboutResultsCard(
                  cardBg: cardBg,
                  borderColor: borderColor,
                  textPrimary: textPrimary,
                  textMuted: textMuted,
                ),
                const SizedBox(height: 8),
              ],
            ),
          ),
        ),
      ),
    );
  }

  /// Exact Hero Layout from screenshot:
  /// - Pharmacy Store building (with cross sign, awning, door, windows)
  /// - "Find Nearby Pharmacies" headline
  /// - "Search for pharmacies and medical stores near your current location."
  /// - Folded map with prominent red location pin and white medical cross
  Widget _buildHeroHeader({
    required Color textPrimary,
    required Color textMuted,
  }) {
    return Column(
      children: [
        const SizedBox(height: 8),
        // 3D Pharmacy Store Building Icon
        Center(
          child: Container(
            width: 90,
            height: 80,
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              boxShadow: [
                BoxShadow(
                  color: const Color(0xFF075A70).withValues(alpha: 0.08),
                  blurRadius: 16,
                  offset: const Offset(0, 4),
                ),
              ],
            ),
            child: CustomPaint(
              painter: _PharmacyStoreBuildingPainter(),
            ),
          ),
        ),
        const SizedBox(height: 12),

        // Main Title
        Text(
          'Find Nearby Pharmacies',
          textAlign: TextAlign.center,
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.bold,
            color: textPrimary,
            letterSpacing: -0.2,
          ),
        ),
        const SizedBox(height: 4),

        // Subtitle
        Text(
          'Search for pharmacies and medical stores\nnear your current location.',
          textAlign: TextAlign.center,
          style: TextStyle(
            fontSize: 12.5,
            color: textMuted,
            height: 1.35,
          ),
        ),
        const SizedBox(height: 10),

        // Folded Map with Red Pin & Scenery
        SizedBox(
          height: 95,
          child: CustomPaint(
            painter: _FoldedMapPinPainter(),
            size: const Size(double.infinity, 95),
          ),
        ),
      ],
    );
  }

  /// Card 1: Your Location
  Widget _buildLocationCard({
    required Color cardBg,
    required Color borderColor,
    required Color textPrimary,
    required Color textMuted,
  }) {
    // 1. Permission Denied
    if (_locationStatus == DeviceLocationStatus.permissionDenied ||
        _locationStatus == DeviceLocationStatus.permissionPermanentlyDenied) {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          color: cardBg,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: const Color(0xFFEF4444).withValues(alpha: 0.4)),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: const Color(0xFFEF4444).withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.location_off_rounded,
                color: Color(0xFFEF4444),
                size: 20,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Location Permission Required',
                    style: TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.bold,
                      color: textPrimary,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    'Tap to grant permission to find nearby stores',
                    style: TextStyle(fontSize: 11.5, color: textMuted),
                  ),
                ],
              ),
            ),
            TextButton(
              onPressed: _handlePermissionRequest,
              style: TextButton.styleFrom(
                foregroundColor: const Color(0xFF075A70),
                padding: const EdgeInsets.symmetric(horizontal: 8),
              ),
              child: Text(ref.read(appStringsProvider).allowLocationAccess, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      );
    }

    // 2. Services Disabled
    if (_locationStatus == DeviceLocationStatus.serviceDisabled) {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          color: cardBg,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: const Color(0xFFF59E0B).withValues(alpha: 0.4)),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: const Color(0xFFF59E0B).withValues(alpha: 0.1),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.gps_off_rounded,
                color: Color(0xFFF59E0B),
                size: 20,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Location Services Disabled',
                    style: TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.bold,
                      color: textPrimary,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    'Please enable GPS in device settings',
                    style: TextStyle(fontSize: 11.5, color: textMuted),
                  ),
                ],
              ),
            ),
            TextButton(
              onPressed: _handlePermissionRequest,
              style: TextButton.styleFrom(
                foregroundColor: const Color(0xFFF59E0B),
                padding: const EdgeInsets.symmetric(horizontal: 8),
              ),
              child: Text(ref.read(appStringsProvider).enableLocationServices, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.bold)),
            ),
          ],
        ),
      );
    }

    // 3. Normal State (Detecting or Acquired)
    final hasCoords = _userCoordinates != null && _userCoordinates!.isValid;
    final latText = hasCoords ? _formatCoordinate(_userCoordinates!.latitude, true) : '';
    final lonText = hasCoords ? _formatCoordinate(_userCoordinates!.longitude, false) : '';
    final coordsSubtitle = hasCoords
        ? 'Using your device\'s current location ($latText, $lonText)'
        : 'Using your device\'s current location';

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      decoration: BoxDecoration(
        color: cardBg,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: borderColor),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.02),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Row(
        children: [
          // Left teal pin badge
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: const Color(0xFF075A70).withValues(alpha: 0.1),
              shape: BoxShape.circle,
            ),
            child: const Icon(
              Icons.location_on_rounded,
              color: Color(0xFF075A70),
              size: 20,
            ),
          ),
          const SizedBox(width: 12),

          // Title & subtitle
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Your Location',
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.bold,
                    color: textPrimary,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  coordsSubtitle,
                  style: TextStyle(
                    fontSize: 12,
                    color: textMuted,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),

          // Right Status Checkmark or Loading
          if (_isDetectingLocation)
            const SizedBox(
              width: 20,
              height: 20,
              child: CircularProgressIndicator(
                strokeWidth: 2,
                color: Color(0xFF075A70),
              ),
            )
          else
            const Icon(
              Icons.check_circle_rounded,
              color: Color(0xFF22C55E),
              size: 22,
            ),
        ],
      ),
    );
  }

  /// Card 2: Search Radius
  Widget _buildRadiusCard({
    required Color cardBg,
    required Color borderColor,
    required Color textPrimary,
    required Color textMuted,
    required bool isDark,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: cardBg,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: borderColor),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.02),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header Row
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: const Color(0xFF075A70).withValues(alpha: 0.1),
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.search_rounded,
                  color: Color(0xFF075A70),
                  size: 20,
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Search Radius',
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.bold,
                        color: textPrimary,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'Find pharmacies within a selected distance.',
                      style: TextStyle(
                        fontSize: 12,
                        color: textMuted,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),

          // Radius chips row: 5 km, 10 km, 25 km
          Row(
            children: _radiusOptions.map((radius) {
              final isSelected = radius == _selectedRadiusMeters;
              final kmLabel = _formatRadiusKm(radius);

              return Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 4),
                  child: InkWell(
                    onTap: () {
                      setState(() {
                        _selectedRadiusMeters = radius;
                      });
                    },
                    borderRadius: BorderRadius.circular(12),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 180),
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      decoration: BoxDecoration(
                        color: isSelected
                            ? const Color(0xFF075A70)
                            : (isDark
                                ? MedScanTheme.surface
                                : const Color(0xFFE8F3F3)),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: isSelected
                              ? const Color(0xFF075A70)
                              : const Color(0xFFD4E6E6),
                          width: 1.0,
                        ),
                      ),
                      alignment: Alignment.center,
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Text(
                            kmLabel,
                            style: TextStyle(
                              fontSize: 13.5,
                              fontWeight: FontWeight.bold,
                              color: isSelected
                                  ? Colors.white
                                  : const Color(0xFF075A70),
                            ),
                          ),
                          if (isSelected) ...[
                            const SizedBox(width: 5),
                            const Icon(
                              Icons.check_circle_rounded,
                              color: Colors.white,
                              size: 15,
                            ),
                          ],
                        ],
                      ),
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }

  /// Card 3: About Results
  Widget _buildAboutResultsCard({
    required Color cardBg,
    required Color borderColor,
    required Color textPrimary,
    required Color textMuted,
  }) {
    return InkWell(
      onTap: _showDataAccuracyDialog,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: cardBg,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: borderColor),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.all(4),
              child: const Icon(
                Icons.info_outline_rounded,
                color: Color(0xFF075A70),
                size: 20,
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'About Results',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.bold,
                      color: textPrimary,
                    ),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    'Pharmacies are found from OpenStreetMap (community-provided, free data). Coverage may be limited in some areas.',
                    style: TextStyle(
                      fontSize: 11.5,
                      height: 1.35,
                      color: textMuted,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Custom Painter for the 3D Pharmacy Store Building Icon
class _PharmacyStoreBuildingPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    // Roof billboard with medical cross
    final signRect = RRect.fromRectAndRadius(
      Rect.fromCenter(center: Offset(w * 0.5, h * 0.22), width: w * 0.38, height: h * 0.24),
      const Radius.circular(6),
    );
    final signPaint = Paint()..color = const Color(0xFFE2F3F3);
    canvas.drawRRect(signRect, signPaint);

    final signBorderPaint = Paint()
      ..color = const Color(0xFF075A70)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.0;
    canvas.drawRRect(signRect, signBorderPaint);

    // Green medical cross inside billboard
    final crossPaint = Paint()..color = const Color(0xFF10B981);
    canvas.drawRect(
      Rect.fromCenter(center: Offset(w * 0.5, h * 0.22), width: 6, height: 14),
      crossPaint,
    );
    canvas.drawRect(
      Rect.fromCenter(center: Offset(w * 0.5, h * 0.22), width: 14, height: 6),
      crossPaint,
    );

    // Store walls
    final wallRect = RRect.fromRectAndRadius(
      Rect.fromLTWH(w * 0.15, h * 0.44, w * 0.7, h * 0.5),
      const Radius.circular(4),
    );
    final wallPaint = Paint()..color = const Color(0xFFE8F4F4);
    canvas.drawRRect(wallRect, wallPaint);

    // Store door & window
    final doorRect = Rect.fromLTWH(w * 0.42, h * 0.62, w * 0.16, h * 0.32);
    canvas.drawRect(doorRect, Paint()..color = const Color(0xFF075A70));

    final windowRect = Rect.fromLTWH(w * 0.22, h * 0.62, w * 0.14, h * 0.22);
    canvas.drawRect(windowRect, Paint()..color = const Color(0xFFBCE3E3));

    // Awning with alternating teal and cyan stripes
    final awningPath = Path()
      ..moveTo(w * 0.10, h * 0.52)
      ..lineTo(w * 0.16, h * 0.38)
      ..lineTo(w * 0.84, h * 0.38)
      ..lineTo(w * 0.90, h * 0.52)
      ..close();
    canvas.drawPath(awningPath, Paint()..color = const Color(0xFF075A70));

    // Scalloped / striped details
    final stripeCount = 5;
    final stripeWidth = (w * 0.74) / stripeCount;
    for (int i = 0; i < stripeCount; i++) {
      if (i % 2 == 1) {
        final x1 = w * 0.13 + i * stripeWidth;
        final stripePath = Path()
          ..moveTo(x1, h * 0.52)
          ..lineTo(x1 + 3, h * 0.38)
          ..lineTo(x1 + stripeWidth - 3, h * 0.38)
          ..lineTo(x1 + stripeWidth, h * 0.52)
          ..close();
        canvas.drawPath(stripePath, Paint()..color = const Color(0xFF4DB6AC));
      }
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Custom Painter for the Folded Map with Red Pin & Surrounding Scenery
class _FoldedMapPinPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final cx = w * 0.5;

    // 1. Pale background city skyline silhouette
    final cityPaint = Paint()..color = const Color(0xFFD7EBEB).withValues(alpha: 0.6);
    canvas.drawRect(Rect.fromLTWH(cx - 100, h * 0.15, 24, h * 0.5), cityPaint);
    canvas.drawRect(Rect.fromLTWH(cx - 72, h * 0.25, 28, h * 0.4), cityPaint);
    canvas.drawRect(Rect.fromLTWH(cx + 44, h * 0.20, 26, h * 0.45), cityPaint);
    canvas.drawRect(Rect.fromLTWH(cx + 74, h * 0.12, 22, h * 0.53), cityPaint);

    // 2. Soft flanking trees (left and right)
    final treeTrunkPaint = Paint()..color = const Color(0xFF8BA5A5);
    final treeFoliagePaint = Paint()..color = const Color(0xFFA5D6A7);

    // Left tree
    canvas.drawRect(Rect.fromLTWH(cx - 130, h * 0.4, 6, 25), treeTrunkPaint);
    canvas.drawCircle(Offset(cx - 127, h * 0.35), 20, treeFoliagePaint);

    // Right tree
    canvas.drawRect(Rect.fromLTWH(cx + 124, h * 0.4, 6, 25), treeTrunkPaint);
    canvas.drawCircle(Offset(cx + 127, h * 0.35), 20, treeFoliagePaint);

    // 3. Folded 3D map in mint green with perspective folds (4 panels)
    final mapY = h * 0.56;
    final mapH = 34.0;
    final foldW = 44.0;

    final p1 = Offset(cx - foldW * 2, mapY + 6);
    final p2 = Offset(cx - foldW, mapY - 6);
    final p3 = Offset(cx, mapY + 6);
    final p4 = Offset(cx + foldW, mapY - 6);
    final p5 = Offset(cx + foldW * 2, mapY + 6);

    // Panel 1 (left up-slope)
    final panel1 = Path()
      ..moveTo(p1.dx, p1.dy)
      ..lineTo(p2.dx, p2.dy)
      ..lineTo(p2.dx, p2.dy + mapH)
      ..lineTo(p1.dx, p1.dy + mapH)
      ..close();
    canvas.drawPath(panel1, Paint()..color = const Color(0xFFC8E6C9));

    // Panel 2 (left center down-slope)
    final panel2 = Path()
      ..moveTo(p2.dx, p2.dy)
      ..lineTo(p3.dx, p3.dy)
      ..lineTo(p3.dx, p3.dy + mapH)
      ..lineTo(p2.dx, p2.dy + mapH)
      ..close();
    canvas.drawPath(panel2, Paint()..color = const Color(0xFFA5D6A7));

    // Panel 3 (right center up-slope)
    final panel3 = Path()
      ..moveTo(p3.dx, p3.dy)
      ..lineTo(p4.dx, p4.dy)
      ..lineTo(p4.dx, p4.dy + mapH)
      ..lineTo(p3.dx, p3.dy + mapH)
      ..close();
    canvas.drawPath(panel3, Paint()..color = const Color(0xFFC8E6C9));

    // Panel 4 (right down-slope)
    final panel4 = Path()
      ..moveTo(p4.dx, p4.dy)
      ..lineTo(p5.dx, p5.dy)
      ..lineTo(p5.dx, p5.dy + mapH)
      ..lineTo(p4.dx, p4.dy + mapH)
      ..close();
    canvas.drawPath(panel4, Paint()..color = const Color(0xFFA5D6A7));

    // White outline border for folded map
    final mapBorder = Path()
      ..moveTo(p1.dx, p1.dy)
      ..lineTo(p2.dx, p2.dy)
      ..lineTo(p3.dx, p3.dy)
      ..lineTo(p4.dx, p4.dy)
      ..lineTo(p5.dx, p5.dy)
      ..lineTo(p5.dx, p5.dy + mapH)
      ..lineTo(p4.dx, p4.dy + mapH)
      ..lineTo(p3.dx, p3.dy + mapH)
      ..lineTo(p2.dx, p2.dy + mapH)
      ..lineTo(p1.dx, p1.dy + mapH)
      ..close();
    canvas.drawPath(
      mapBorder,
      Paint()
        ..color = Colors.white
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.0,
    );

    // Subtle road grid on map
    final roadPaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.5)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2;
    canvas.drawLine(
      Offset(cx - foldW * 1.5, mapY + mapH * 0.5),
      Offset(cx + foldW * 1.5, mapY + mapH * 0.5),
      roadPaint,
    );

    // 4. Red Map Location Pin in the center of the folded map
    final pinTip = Offset(cx, mapY + 12);
    final pinHeadCenter = Offset(cx, mapY - 14);
    final pinRadius = 16.0;

    // Ground shadow under pin tip
    canvas.drawOval(
      Rect.fromCenter(center: Offset(pinTip.dx, pinTip.dy + 2), width: 14, height: 6),
      Paint()..color = Colors.black.withValues(alpha: 0.2),
    );

    // Pin shape
    final pinPath = Path()
      ..moveTo(pinTip.dx, pinTip.dy)
      ..quadraticBezierTo(
        pinTip.dx - pinRadius * 0.9,
        pinHeadCenter.dy + 8,
        pinHeadCenter.dx - pinRadius,
        pinHeadCenter.dy,
      )
      ..arcTo(
        Rect.fromCircle(center: pinHeadCenter, radius: pinRadius),
        math.pi,
        math.pi,
        false,
      )
      ..quadraticBezierTo(
        pinTip.dx + pinRadius * 0.9,
        pinHeadCenter.dy + 8,
        pinTip.dx,
        pinTip.dy,
      )
      ..close();

    // Fill pin in vibrant red
    canvas.drawPath(pinPath, Paint()..color = const Color(0xFFEF4444));

    // Crisp white medical cross inside pin head
    final pinCrossPaint = Paint()..color = Colors.white;
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(center: pinHeadCenter, width: 4.5, height: 14),
        const Radius.circular(1.5),
      ),
      pinCrossPaint,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(center: pinHeadCenter, width: 14, height: 4.5),
        const Radius.circular(1.5),
      ),
      pinCrossPaint,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
