import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/theme.dart';
import '../../models/verification_record_model.dart';
import '../../providers/auth_providers.dart';
import '../../providers/safety_providers.dart';
import '../../providers/verification_providers.dart';
import '../../providers/app_settings_providers.dart';
import '../../shared/widgets/empty_state.dart';

/// Clean verification history screen showing audit logs of scanned packaging.
/// Supports detailed record inspection, individual item deletion, and full history clearing.
class VerificationHistoryScreen extends ConsumerStatefulWidget {
  const VerificationHistoryScreen({super.key});

  @override
  ConsumerState<VerificationHistoryScreen> createState() =>
      _VerificationHistoryScreenState();
}

class _VerificationHistoryScreenState
    extends ConsumerState<VerificationHistoryScreen> {
  bool _isOperating = false;

  Color _getStatusColor(VerificationRecordModel r) {
    if (r.isGreen) return AppColors.emerald;
    if (r.isRed) return AppColors.error;
    if (r.isAmber) return AppColors.warning;
    return AppColors.textMuted;
  }

  IconData _getStatusIcon(VerificationRecordModel r) {
    if (r.isGreen) return Icons.verified_rounded;
    if (r.isRed) return Icons.gpp_bad_rounded;
    if (r.isAmber) return Icons.warning_amber_rounded;
    return Icons.help_outline_rounded;
  }

  String _formatTimestamp(DateTime dt) {
    final year = dt.year;
    final month = dt.month.toString().padLeft(2, '0');
    final day = dt.day.toString().padLeft(2, '0');
    final hour = dt.hour.toString().padLeft(2, '0');
    final min = dt.minute.toString().padLeft(2, '0');
    return '$year-$month-$day $hour:$min';
  }

  Future<void> _confirmDeleteRecord(
    VerificationRecordModel record,
  ) async {
    final user = ref.read(authStateProvider).value;
    if (user == null) return;
    final strings = ref.read(appStringsProvider);

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(strings.deleteScanRecordTitle),
        content: Text(
          strings.deleteScanRecordConfirm(record.medicineName),
          style: const TextStyle(fontSize: 13.5),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: Text(strings.cancel),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.error,
              foregroundColor: Colors.white,
            ),
            onPressed: () => Navigator.of(ctx).pop(true),
            child: Text(strings.delete),
          ),
        ],
      ),
    );

    if (confirmed == true && mounted) {
      setState(() => _isOperating = true);
      final success = await ref
          .read(verificationServiceProvider)
          .deleteVerificationRecord(record.id, user.uid);
      if (mounted) {
        setState(() => _isOperating = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              success
                  ? 'Record deleted from your history.'
                  : 'Failed to delete record. Please try again.',
            ),
            behavior: SnackBarBehavior.floating,
          ),
        );
      }
    }
  }

  Future<void> _confirmClearHistory() async {
    final user = ref.read(authStateProvider).value;
    if (user == null) return;

    final strings = ref.read(appStringsProvider);
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(strings.clearAllScanHistoryPrompt),
        content: Text(
          strings.isUrdu
              ? 'کیا آپ واقعی اپنا مکمل اسکین ریکارڈ صاف کرنا چاہتے ہیں؟ یہ عمل واپس نہیں ہو سکتا۔'
              : 'Are you sure you want to clear your entire personal scan history? This action cannot be undone.\n\n'
                'Note: Regulatory and anti-counterfeit audit records remain preserved in the secure ledger.',
          style: const TextStyle(fontSize: 13.5),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: Text(strings.cancel),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.error,
              foregroundColor: Colors.white,
            ),
            onPressed: () => Navigator.of(ctx).pop(true),
            child: Text(strings.clearAllHistoryAction),
          ),
        ],
      ),
    );

    if (confirmed == true && mounted) {
      setState(() => _isOperating = true);
      final success = await ref
          .read(verificationServiceProvider)
          .clearUserVerificationHistory(user.uid);
      if (mounted) {
        setState(() => _isOperating = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              success
                  ? 'Personal scan history cleared.'
                  : 'Failed to clear history. Please try again.',
            ),
            behavior: SnackBarBehavior.floating,
          ),
        );
      }
    }
  }

  void _showRecordDetails(
    BuildContext context,
    VerificationRecordModel record,
  ) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final cardBg = Theme.of(context).cardColor;
    final statusColor = _getStatusColor(record);
    final statusIcon = _getStatusIcon(record);
    final textPrimary = isDark
        ? const Color(0xFFF8FAFC)
        : const Color(0xFF0F172A);
    final textMuted = isDark
        ? const Color(0xFF94A3B8)
        : const Color(0xFF64748B);
    final surfaceBg = isDark
        ? const Color(0xFF1E293B)
        : const Color(0xFFF8FAFC);
    final borderColor = isDark
        ? const Color(0xFF334155)
        : const Color(0xFFE2E8F0);

    final strings = ref.read(appStringsProvider);
    bool isExpanded = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: cardBg,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (context, setSheetState) {
            return SafeArea(
              child: Padding(
                padding: EdgeInsets.only(
                  bottom: MediaQuery.of(context).viewInsets.bottom,
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const SizedBox(height: 10),
                    // Drag pill
                    Center(
                      child: Container(
                        width: 36,
                        height: 4,
                        decoration: BoxDecoration(
                          color: Colors.grey.withValues(alpha: 0.35),
                          borderRadius: BorderRadius.circular(2),
                        ),
                      ),
                    ),
                    const SizedBox(height: 12),

                    // Header
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 18),
                      child: Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(8),
                            decoration: BoxDecoration(
                              color: statusColor.withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(10),
                            ),
                            child: Icon(statusIcon, color: statusColor, size: 22),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  record.medicineName.isNotEmpty
                                      ? record.medicineName
                                      : 'Unidentified Medicine',
                                  style: TextStyle(
                                    fontSize: 16,
                                    fontWeight: FontWeight.w800,
                                    color: textPrimary,
                                  ),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  record.displayStatus,
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w700,
                                    color: statusColor,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          IconButton(
                            icon: const Icon(Icons.close_rounded, size: 20),
                            padding: EdgeInsets.zero,
                            constraints: const BoxConstraints(),
                            onPressed: () => Navigator.of(ctx).pop(),
                          ),
                        ],
                      ),
                    ),

                    const SizedBox(height: 12),
                    const Divider(height: 1),

                    // Scrollable content area
                    Flexible(
                      child: SingleChildScrollView(
                        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            // ── 1. Essential Information Card ──
                            Container(
                              padding: const EdgeInsets.all(14),
                              decoration: BoxDecoration(
                                color: surfaceBg,
                                borderRadius: BorderRadius.circular(14),
                                border: Border.all(color: borderColor),
                              ),
                              child: Column(
                                children: [
                                  _buildCompactRow(
                                    label: 'Verification Status',
                                    value: record.displayStatus,
                                    valueColor: statusColor,
                                    isBold: true,
                                    textMuted: textMuted,
                                    textPrimary: textPrimary,
                                  ),
                                  const SizedBox(height: 8),
                                  _buildCompactRow(
                                    label: 'Batch / LOT No.',
                                    value: record.batchNumber.isNotEmpty
                                        ? record.batchNumber
                                        : 'Not recorded',
                                    textMuted: textMuted,
                                    textPrimary: textPrimary,
                                  ),
                                  const SizedBox(height: 8),
                                  _buildCompactRow(
                                    label: 'QR Identifier',
                                    value: record.identifier.isNotEmpty
                                        ? record.identifier
                                        : 'Not recorded',
                                    textMuted: textMuted,
                                    textPrimary: textPrimary,
                                  ),
                                  const SizedBox(height: 8),
                                  _buildCompactRow(
                                    label: 'Manufacturer',
                                    value: record.manufacturer.isNotEmpty
                                        ? record.manufacturer
                                        : 'Not recorded',
                                    textMuted: textMuted,
                                    textPrimary: textPrimary,
                                  ),
                                  const SizedBox(height: 8),
                                  _buildCompactRow(
                                    label: 'Scan Timestamp',
                                    value: _formatTimestamp(record.verifiedAt),
                                    textMuted: textMuted,
                                    textPrimary: textPrimary,
                                  ),
                                ],
                              ),
                            ),

                            const SizedBox(height: 10),

                            // ── 2. Collapsible More Details Section ──
                            InkWell(
                              borderRadius: BorderRadius.circular(10),
                              onTap: () => setSheetState(() => isExpanded = !isExpanded),
                              child: Padding(
                                padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
                                child: Row(
                                  children: [
                                    Icon(
                                      isExpanded
                                          ? Icons.unfold_less_rounded
                                          : Icons.tune_rounded,
                                      size: 16,
                                      color: MedScanTheme.primaryTeal,
                                    ),
                                    const SizedBox(width: 8),
                                    Text(
                                      isExpanded ? 'Hide Technical Details' : 'More Verification Details',
                                      style: const TextStyle(
                                        fontSize: 12.5,
                                        fontWeight: FontWeight.w700,
                                        color: MedScanTheme.primaryTeal,
                                      ),
                                    ),
                                    const Spacer(),
                                    Icon(
                                      isExpanded
                                          ? Icons.keyboard_arrow_up_rounded
                                          : Icons.keyboard_arrow_down_rounded,
                                      size: 18,
                                      color: MedScanTheme.primaryTeal,
                                    ),
                                  ],
                                ),
                              ),
                            ),

                            if (isExpanded) ...[
                              Container(
                                width: double.infinity,
                                margin: const EdgeInsets.only(top: 4),
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: surfaceBg,
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(color: borderColor),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    _buildCompactRow(
                                      label: 'Risk Level Code',
                                      value: record.riskLevel.isNotEmpty ? record.riskLevel : 'Not recorded',
                                      textMuted: textMuted,
                                      textPrimary: textPrimary,
                                    ),
                                    if (record.statusLabel != null && record.statusLabel!.isNotEmpty) ...[
                                      const SizedBox(height: 6),
                                      _buildCompactRow(
                                        label: 'Registry Label',
                                        value: record.statusLabel!,
                                        textMuted: textMuted,
                                        textPrimary: textPrimary,
                                      ),
                                    ],
                                    if (record.verificationStatus.isNotEmpty &&
                                        record.verificationStatus != record.displayStatus) ...[
                                      const SizedBox(height: 6),
                                      _buildCompactRow(
                                        label: 'Engine Status',
                                        value: record.verificationStatus,
                                        textMuted: textMuted,
                                        textPrimary: textPrimary,
                                      ),
                                    ],
                                    if (record.reasons.isNotEmpty) ...[
                                      const SizedBox(height: 10),
                                      Text(
                                        'Verification Reasons & Warnings:',
                                        style: TextStyle(
                                          fontSize: 11.5,
                                          fontWeight: FontWeight.w700,
                                          color: textPrimary,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      ...record.reasons.map(
                                        (r) => Padding(
                                          padding: const EdgeInsets.only(bottom: 3),
                                          child: Text(
                                            '• $r',
                                            style: TextStyle(fontSize: 11.5, height: 1.3, color: textMuted),
                                          ),
                                        ),
                                      ),
                                    ],
                                    if (record.observedData.isNotEmpty) ...[
                                      const SizedBox(height: 10),
                                      Text(
                                        'Observed Package Fields:',
                                        style: TextStyle(
                                          fontSize: 11.5,
                                          fontWeight: FontWeight.w700,
                                          color: textPrimary,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      Wrap(
                                        spacing: 6,
                                        runSpacing: 4,
                                        children: record.observedData.entries
                                            .map(
                                              (e) => Container(
                                                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                                                decoration: BoxDecoration(
                                                  color: isDark ? AppColors.darkSubtle : AppColors.lightSubtle,
                                                  borderRadius: BorderRadius.circular(6),
                                                ),
                                                child: Text(
                                                  '${e.key}: ${e.value}',
                                                  style: TextStyle(fontSize: 10.5, color: textPrimary),
                                                ),
                                              ),
                                            )
                                            .toList(),
                                      ),
                                    ],
                                    if (record.reasons.isEmpty && record.observedData.isEmpty)
                                      Padding(
                                        padding: const EdgeInsets.symmetric(vertical: 4),
                                        child: Text(
                                          'No additional technical telemetry recorded for this scan.',
                                          style: TextStyle(fontSize: 11.5, color: textMuted, fontStyle: FontStyle.italic),
                                        ),
                                      ),
                                  ],
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ),

                    // ── 3. Bottom Action Bar (Fixed, Always Visible) ──
                    const Divider(height: 1),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
                      child: Row(
                        children: [
                          Expanded(
                            child: OutlinedButton.icon(
                              style: OutlinedButton.styleFrom(
                                foregroundColor: AppColors.error,
                                side: const BorderSide(color: AppColors.error),
                                padding: const EdgeInsets.symmetric(vertical: 10),
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(10),
                                ),
                              ),
                              icon: const Icon(Icons.delete_outline_rounded, size: 16),
                              label: Text(strings.delete, style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.bold)),
                              onPressed: () {
                                Navigator.of(ctx).pop();
                                _confirmDeleteRecord(record);
                              },
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: ElevatedButton(
                              style: ElevatedButton.styleFrom(
                                backgroundColor: MedScanTheme.primaryTeal,
                                foregroundColor: Colors.white,
                                padding: const EdgeInsets.symmetric(vertical: 10),
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(10),
                                ),
                              ),
                              onPressed: () => Navigator.of(ctx).pop(),
                              child: Text(strings.isUrdu ? 'مکمل' : 'Done', style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.bold)),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  Widget _buildCompactRow({
    required String label,
    required String value,
    Color? valueColor,
    bool isBold = false,
    required Color textMuted,
    required Color textPrimary,
  }) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 130,
          child: Text(
            label,
            style: TextStyle(
              fontSize: 12,
              color: textMuted,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        Expanded(
          child: Text(
            value,
            style: TextStyle(
              fontSize: 12.5,
              fontWeight: isBold ? FontWeight.w700 : FontWeight.w600,
              color: valueColor ?? textPrimary,
            ),
          ),
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    final strings = ref.watch(appStringsProvider);
    final historyAsync = ref.watch(verificationHistoryProvider);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final cardBg = Theme.of(context).cardColor;
    final borderColor = isDark
        ? const Color(0xFF334155)
        : const Color(0xFFE2E8F0);
    final textPrimary = isDark
        ? const Color(0xFFF8FAFC)
        : const Color(0xFF0F172A);
    final textMuted = isDark
        ? const Color(0xFF94A3B8)
        : const Color(0xFF64748B);

    return Scaffold(
      appBar: AppBar(
        title: Text(strings.scanHistory),
        elevation: 0,
        actions: [
          historyAsync.maybeWhen(
            data: (records) {
              if (records.isEmpty) return const SizedBox.shrink();
              return IconButton(
                icon: const Icon(Icons.delete_sweep_rounded),
                tooltip: strings.clearAllHistoryAction,
                onPressed: _isOperating ? null : () => _confirmClearHistory(),
              );
            },
            orElse: () => const SizedBox.shrink(),
          ),
        ],
      ),
      body: Stack(
        children: [
          historyAsync.when(
            data: (records) {
              if (records.isEmpty) {
                return const EmptyState(
                  title: 'No Verification Scans Yet',
                  message:
                      'Use the MedScan OCR camera or barcode scanner to verify packaging authenticity and safety alerts.',
                  icon: Icons.history_rounded,
                );
              }

              return ListView.separated(
                padding: const EdgeInsets.all(16),
                itemCount: records.length,
                separatorBuilder: (context, index) => const SizedBox(height: 12),
                itemBuilder: (context, index) {
                  final r = records[index];
                  final statusColor = _getStatusColor(r);
                  final statusIcon = _getStatusIcon(r);
                  final statusText = r.displayStatus;

                  return Material(
                    color: Colors.transparent,
                    child: InkWell(
                      borderRadius: BorderRadius.circular(16),
                      onTap: () => _showRecordDetails(context, r),
                      child: Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: cardBg,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: borderColor),
                          boxShadow: isDark ? [] : AppColors.subtleShadow,
                        ),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Container(
                              padding: const EdgeInsets.all(10),
                              decoration: BoxDecoration(
                                color: statusColor.withValues(alpha: 0.12),
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Icon(
                                statusIcon,
                                color: statusColor,
                                size: 24,
                              ),
                            ),
                            const SizedBox(width: 14),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      Expanded(
                                        child: Text(
                                          r.medicineName.isNotEmpty
                                              ? r.medicineName
                                              : 'Unidentified Medicine',
                                          style: TextStyle(
                                            fontWeight: FontWeight.w800,
                                            fontSize: 15,
                                            color: textPrimary,
                                          ),
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                      ),
                                      Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 8,
                                          vertical: 3,
                                        ),
                                        decoration: BoxDecoration(
                                          color: statusColor.withValues(alpha: 0.12),
                                          borderRadius: BorderRadius.circular(6),
                                        ),
                                        child: Text(
                                          statusText,
                                          style: TextStyle(
                                            color: statusColor,
                                            fontSize: 11,
                                            fontWeight: FontWeight.w700,
                                          ),
                                        ),
                                      ),
                                      PopupMenuButton<String>(
                                        padding: EdgeInsets.zero,
                                        icon: Icon(
                                          Icons.more_vert_rounded,
                                          size: 20,
                                          color: textMuted,
                                        ),
                                        onSelected: (value) {
                                          if (value == 'details') {
                                            _showRecordDetails(context, r);
                                          } else if (value == 'delete') {
                                            _confirmDeleteRecord(r);
                                          }
                                        },
                                        itemBuilder: (ctx) => [
                                          PopupMenuItem(
                                            value: 'details',
                                            child: Row(
                                              children: [
                                                const Icon(Icons.info_outline_rounded, size: 18),
                                                const SizedBox(width: 8),
                                                Text(strings.viewDetails),
                                              ],
                                            ),
                                          ),
                                          PopupMenuItem(
                                            value: 'delete',
                                            child: Row(
                                              children: [
                                                const Icon(Icons.delete_outline_rounded, size: 18, color: AppColors.error),
                                                const SizedBox(width: 8),
                                                Text(strings.delete, style: const TextStyle(color: AppColors.error)),
                                              ],
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    '${r.batchNumber.isNotEmpty ? "Batch: ${r.batchNumber}" : "Batch: Not recorded"} • ${_formatTimestamp(r.verifiedAt)}',
                                    style: TextStyle(fontSize: 12, color: textMuted),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  );
                },
              );
            },
            loading: () => const Center(
              child: CircularProgressIndicator(color: AppColors.primary),
            ),
            error: (e, st) => Center(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(Icons.error_outline_rounded, size: 48, color: AppColors.error),
                  const SizedBox(height: 12),
                  Text(
                    strings.isUrdu
                        ? 'ہسٹری لوڈ کرنے میں ناکامی: ${strings.formatUserError(e)}'
                        : 'Failed to load history: ${strings.formatUserError(e)}',
                    style: const TextStyle(color: AppColors.error),
                  ),
                ],
              ),
            ),
          ),
          if (_isOperating)
            Container(
              color: Colors.black.withValues(alpha: 0.3),
              child: const Center(
                child: CircularProgressIndicator(color: AppColors.primary),
              ),
            ),
        ],
      ),
    );
  }
}
