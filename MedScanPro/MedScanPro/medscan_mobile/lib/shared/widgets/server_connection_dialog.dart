import 'package:flutter/material.dart';
import '../../services/host_resolver.dart';

/// Interactive Server & Local Hub Connection Dialog.
/// Allows the user or presenter to inspect the current backend IP,
/// test reachability, update the host, or paste a pairing URL
/// without requiring a Flutter rebuild or code modification.
class ServerConnectionDialog extends StatefulWidget {
  final VoidCallback? onSaved;

  const ServerConnectionDialog({super.key, this.onSaved});

  static Future<void> show(BuildContext context, {VoidCallback? onSaved}) {
    return showDialog<void>(
      context: context,
      barrierDismissible: true,
      builder: (ctx) => ServerConnectionDialog(onSaved: onSaved),
    );
  }

  @override
  State<ServerConnectionDialog> createState() => _ServerConnectionDialogState();
}

class _ServerConnectionDialogState extends State<ServerConnectionDialog> {
  late final TextEditingController _hostController;
  bool _isTesting = false;
  bool? _isReachable;
  String _statusMessage = '';

  @override
  void initState() {
    super.initState();
    _hostController = TextEditingController(text: HostResolver.currentHost);
  }

  @override
  void dispose() {
    _hostController.dispose();
    super.dispose();
  }

  Future<void> _testConnection() async {
    final host = _hostController.text.trim();
    if (host.isEmpty) return;

    setState(() {
      _isTesting = true;
      _isReachable = null;
      _statusMessage = 'Pinging $host on port 8085 & 3000...';
    });

    final firestoreOk = await HostResolver.testReachability(host, port: HostResolver.firestorePort);
    final webOk = await HostResolver.testReachability(host, port: HostResolver.webPort);

    if (!mounted) return;

    setState(() {
      _isTesting = false;
      _isReachable = firestoreOk || webOk;
      if (firestoreOk && webOk) {
        _statusMessage = 'Hub is fully operational! (Firestore & Next.js online)';
      } else if (firestoreOk) {
        _statusMessage = 'Firestore online (Port 8085), Next.js offline.';
      } else if (webOk) {
        _statusMessage = 'Next.js online (Port 3000), Firestore offline.';
      } else {
        _statusMessage = 'Unreachable. Ensure laptop & phone are on the same Wi-Fi/Hotspot.';
      }
    });
  }

  Future<void> _saveAndApply() async {
    final host = _hostController.text.trim();
    if (host.isEmpty) return;

    await HostResolver.saveHost(host);
    widget.onSaved?.call();

    if (!mounted) return;

    Navigator.of(context).pop();

    final isUrdu = Directionality.of(context) == TextDirection.rtl;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(isUrdu
            ? 'سرور ایڈریس محفوظ ہو گیا ($host)، ایپ دوبارہ شروع کریں'
            : 'Server host saved: $host. Please restart app to apply to Firebase.'),
        backgroundColor: const Color(0xFF0D9488),
        duration: const Duration(seconds: 4),
        action: SnackBarAction(
          label: isUrdu ? 'بند کریں' : 'DISMISS',
          textColor: Colors.white,
          onPressed: () {},
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isUrdu = Directionality.of(context) == TextDirection.rtl;

    return AlertDialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      title: Row(
        children: [
          const Icon(Icons.wifi_tethering, color: Color(0xFF0D9488)),
          const SizedBox(width: 10),
          Text(
            isUrdu ? 'لوکل سرور کنکشن' : 'Local Hub Connection',
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
        ],
      ),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              isUrdu
                  ? 'ڈیسک ٹاپ لانچر پر ظاہر ہونے والا لیپ ٹاپ IPv4 ایڈریس درج کریں۔'
                  : 'Enter the laptop IPv4 address shown in the desktop One-Click Launcher.',
              style: const TextStyle(fontSize: 13, color: Color(0xFF64748B)),
            ),
            const SizedBox(height: 14),
            TextField(
              controller: _hostController,
              keyboardType: TextInputType.text,
              decoration: InputDecoration(
                labelText: isUrdu ? 'سرور / لیپ ٹاپ آئی پی ایڈریس' : 'Laptop Host / IPv4',
                hintText: 'e.g. 192.168.100.8 or 192.168.137.1',
                prefixIcon: const Icon(Icons.laptop_mac),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(10)),
                contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
              ),
            ),
            const SizedBox(height: 12),
            if (_statusMessage.isNotEmpty)
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: _isReachable == true
                      ? const Color(0xFFF0FDF4)
                      : (_isReachable == false ? const Color(0xFFFEF2F2) : const Color(0xFFF8FAFC)),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(
                    color: _isReachable == true
                        ? const Color(0xFF86EFAC)
                        : (_isReachable == false ? const Color(0xFFFECACA) : const Color(0xFFE2E8F0)),
                  ),
                ),
                child: Row(
                  children: [
                    Icon(
                      _isReachable == true
                          ? Icons.check_circle
                          : (_isReachable == false ? Icons.error_outline : Icons.info_outline),
                      size: 18,
                      color: _isReachable == true
                          ? const Color(0xFF16A34A)
                          : (_isReachable == false ? const Color(0xFFDC2626) : const Color(0xFF64748B)),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        _statusMessage,
                        style: TextStyle(
                          fontSize: 12,
                          color: _isReachable == true
                              ? const Color(0xFF15803D)
                              : (_isReachable == false ? const Color(0xFFB91C1C) : const Color(0xFF334155)),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: _isTesting ? null : _testConnection,
          child: _isTesting
              ? const SizedBox(
                  width: 16,
                  height: 16,
                  child: CircularProgressIndicator(strokeWidth: 2),
                )
              : Text(isUrdu ? 'کنکشن چیک کریں' : 'Test Ping'),
        ),
        ElevatedButton(
          onPressed: _saveAndApply,
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFF0D9488),
            foregroundColor: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
          ),
          child: Text(isUrdu ? 'محفوظ اور لاگو کریں' : 'Save & Apply'),
        ),
      ],
    );
  }
}
