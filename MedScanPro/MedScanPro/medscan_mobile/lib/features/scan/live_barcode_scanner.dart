import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import 'package:go_router/go_router.dart';
import '../../providers/app_settings_providers.dart';

class LiveBarcodeScannerScreen extends ConsumerStatefulWidget {
  const LiveBarcodeScannerScreen({super.key});

  @override
  ConsumerState<LiveBarcodeScannerScreen> createState() =>
      _LiveBarcodeScannerScreenState();
}

class _LiveBarcodeScannerScreenState extends ConsumerState<LiveBarcodeScannerScreen> {
  final MobileScannerController controller = MobileScannerController();
  bool _isDisposed = false;

  @override
  void dispose() {
    _isDisposed = true;
    controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final strings = ref.watch(appStringsProvider);
    return Scaffold(
      appBar: AppBar(title: Text(strings.scanBarcodeTitle)),
      body: MobileScanner(
        controller: controller,
        onDetect: (capture) {
          if (_isDisposed) return;
          final List<Barcode> barcodes = capture.barcodes;
          if (barcodes.isNotEmpty) {
            final String? code = barcodes.first.rawValue;
            if (code != null) {
              context.pop(code);
            }
          }
        },
      ),
    );
  }
}
