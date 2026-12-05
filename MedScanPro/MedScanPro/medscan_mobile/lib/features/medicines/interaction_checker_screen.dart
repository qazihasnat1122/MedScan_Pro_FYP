import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../models/medicine_model.dart';
import '../../models/interaction_model.dart';
import '../../services/drug_interaction_engine.dart';
import '../../providers/scan_providers.dart';
import '../../providers/app_settings_providers.dart';

class InteractionCheckerScreen extends ConsumerStatefulWidget {
  final List<MedicineModel>? initialMedicines;

  const InteractionCheckerScreen({super.key, this.initialMedicines});

  @override
  ConsumerState<InteractionCheckerScreen> createState() =>
      _InteractionCheckerScreenState();
}

class _InteractionCheckerScreenState
    extends ConsumerState<InteractionCheckerScreen> {
  final TextEditingController _searchCtrl = TextEditingController();
  final FocusNode _searchFocusNode = FocusNode();

  final List<MedicineModel> _selectedMedicines = [];
  List<MedicineModel> _searchResults = [];
  bool _isSearching = false;
  Timer? _debounceTimer;
  int _searchRequestId = 0;

  final List<String> _quickAddBrands = const [
    'Panadol',
    'Calpol',
    'Brufen',
    'Disprin',
    'Novidat',
    'Risek',
    'Augmentin',
    'Glucophage',
  ];

  @override
  void initState() {
    super.initState();
    if (widget.initialMedicines != null && widget.initialMedicines!.isNotEmpty) {
      _selectedMedicines.addAll(widget.initialMedicines!);
    }
  }

  @override
  void dispose() {
    _debounceTimer?.cancel();
    _searchCtrl.dispose();
    _searchFocusNode.dispose();
    super.dispose();
  }

  void _onSearchChanged(String query) {
    _debounceTimer?.cancel();
    final clean = query.trim();

    if (clean.isEmpty) {
      setState(() {
        _searchResults = [];
        _isSearching = false;
      });
      return;
    }

    _debounceTimer = Timer(const Duration(milliseconds: 300), () {
      _performSearch(clean);
    });
  }

  Future<void> _performSearch(String query) async {
    final currentId = ++_searchRequestId;
    setState(() => _isSearching = true);

    try {
      final repository = ref.read(medicineLookupProvider);
      final ranked = await repository.rankMedicineCandidates(query);

      if (!mounted || currentId != _searchRequestId) return;

      setState(() {
        _searchResults = ranked.map((r) => r.medicine).toList();
        _isSearching = false;
      });
    } catch (e) {
      if (!mounted || currentId != _searchRequestId) return;
      if (kDebugMode) {
        debugPrint('[InteractionChecker] Search error: $e');
      }
      setState(() {
        _searchResults = [];
        _isSearching = false;
      });
    }
  }

  void _addMedicine(MedicineModel medicine) {
    // 1. Prevent duplicate selection of exact same medicine document
    final alreadySelected = _selectedMedicines.any(
      (m) => m.medicineId == medicine.medicineId,
    );

    if (alreadySelected) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            '${medicine.medicineName} is already in the interaction queue.',
            style: const TextStyle(fontWeight: FontWeight.w600),
          ),
          duration: const Duration(seconds: 2),
          behavior: SnackBarBehavior.floating,
          backgroundColor: const Color(0xFFC2410C),
        ),
      );
      return;
    }

    setState(() {
      _selectedMedicines.add(medicine);
      _searchCtrl.clear();
      _searchResults = [];
      _searchFocusNode.unfocus();
    });
  }

  void _removeMedicine(String medicineId) {
    setState(() {
      _selectedMedicines.removeWhere((m) => m.medicineId == medicineId);
    });
  }

  void _clearAll() {
    setState(() {
      _selectedMedicines.clear();
      _searchCtrl.clear();
      _searchResults = [];
    });
  }

  @override
  Widget build(BuildContext context) {
    final strings = ref.watch(appStringsProvider);
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;

    const primaryTeal = Color(0xFF0F766E);
    final surfaceColor =
        isDark ? const Color(0xFF1E293B) : const Color(0xFFFFFFFF);
    final scaffoldBg =
        isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC);
    final textPrimary =
        isDark ? const Color(0xFFF1F5F9) : const Color(0xFF0F172A);
    final textMuted =
        isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    final cardBorder =
        isDark ? const Color(0xFF334155) : const Color(0xFFE2E8F0);

    // Evaluate report reactively
    final report = DrugInteractionEngine.evaluate(
      selectedMedicines: _selectedMedicines,
    );

    return Scaffold(
      backgroundColor: scaffoldBg,
      appBar: AppBar(
        backgroundColor: isDark ? const Color(0xFF1E293B) : Colors.white,
        elevation: 0.5,
        leading: IconButton(
          icon: Icon(
            Icons.arrow_back_ios_new_rounded,
            color: textPrimary,
            size: 20,
          ),
          onPressed: () => context.pop(),
        ),
        title: Text(
          strings.interactionChecker,
          style: TextStyle(
            color: textPrimary,
            fontSize: 18,
            fontWeight: FontWeight.w700,
          ),
        ),
        actions: [
          if (_selectedMedicines.isNotEmpty)
            TextButton.icon(
              onPressed: _clearAll,
              icon: const Icon(Icons.refresh_rounded, size: 18, color: Colors.redAccent),
              label: Text(
                strings.clearAll,
                style: const TextStyle(
                  color: Colors.redAccent,
                  fontWeight: FontWeight.w600,
                  fontSize: 13,
                ),
              ),
            ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // ── 1. Medical Educational Disclaimer Banner ─────────────────────
            _buildDisclaimerCard(isDark),

            const SizedBox(height: 14),

            // ── 2. Search & Selection Card ──────────────────────────────────
            _buildSearchBox(
              isDark: isDark,
              surfaceColor: surfaceColor,
              cardBorder: cardBorder,
              textPrimary: textPrimary,
              textMuted: textMuted,
              primaryTeal: primaryTeal,
            ),

            // ── 3. Autocomplete Search Results Dropdown ──────────────────────
            if (_isSearching)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 8),
                child: Center(
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const SizedBox(
                        width: 16,
                        height: 16,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          color: primaryTeal,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Text(
                        'Searching medicine catalog...',
                        style: TextStyle(fontSize: 12.5, color: textMuted),
                      ),
                    ],
                  ),
                ),
              )
            else if (_searchResults.isNotEmpty)
              _buildSearchResultsList(
                isDark: isDark,
                surfaceColor: surfaceColor,
                cardBorder: cardBorder,
                textPrimary: textPrimary,
                textMuted: textMuted,
                primaryTeal: primaryTeal,
              ),

            const SizedBox(height: 14),

            // ── 4. Quick-Add Brand Suggestion Pills ──────────────────────────
            _buildQuickAddPills(isDark, primaryTeal),

            const SizedBox(height: 18),

            // ── 5. Selected Medicines Queue Header & Cards ──────────────────
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Icon(Icons.medication_rounded, size: 18, color: primaryTeal),
                    const SizedBox(width: 8),
                    Text(
                      'Selected Medicines (${_selectedMedicines.length})',
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: textPrimary,
                      ),
                    ),
                  ],
                ),
                Text(
                  _selectedMedicines.length < 2
                      ? 'Add ${2 - _selectedMedicines.length} more'
                      : 'Screening Active',
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: _selectedMedicines.length < 2
                        ? const Color(0xFFD97706)
                        : primaryTeal,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),

            if (_selectedMedicines.isEmpty)
              _buildEmptyQueueCard(isDark, cardBorder, textMuted)
            else
              ..._selectedMedicines.map(
                (m) => _buildSelectedMedicineCard(
                  m,
                  isDark: isDark,
                  surfaceColor: surfaceColor,
                  cardBorder: cardBorder,
                  textPrimary: textPrimary,
                  textMuted: textMuted,
                ),
              ),

            const SizedBox(height: 20),

            // ── 6. Results Section ──────────────────────────────────────────
            if (_selectedMedicines.length == 1)
              _buildSingleMedicineNotice(isDark)
            else if (_selectedMedicines.length >= 2)
              _buildInteractionReportView(
                report: report,
                isDark: isDark,
                surfaceColor: surfaceColor,
                cardBorder: cardBorder,
                textPrimary: textPrimary,
                textMuted: textMuted,
                primaryTeal: primaryTeal,
              ),

            const SizedBox(height: 28),
          ],
        ),
      ),
    );
  }

  Widget _buildDisclaimerCard(bool isDark) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : const Color(0xFFF0FDFA),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: const Color(0xFF0F766E).withValues(alpha: 0.3),
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(
            Icons.verified_user_outlined,
            color: Color(0xFF0F766E),
            size: 20,
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              DrugInteractionEngine.educationalDisclaimer,
              style: TextStyle(
                fontSize: 11.5,
                height: 1.45,
                color: isDark ? const Color(0xFFCBD5E1) : const Color(0xFF134E4A),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSearchBox({
    required bool isDark,
    required Color surfaceColor,
    required Color cardBorder,
    required Color textPrimary,
    required Color textMuted,
    required Color primaryTeal,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: surfaceColor,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: cardBorder),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: isDark ? 0.2 : 0.04),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: TextField(
        controller: _searchCtrl,
        focusNode: _searchFocusNode,
        onChanged: _onSearchChanged,
        style: TextStyle(fontSize: 14.5, color: textPrimary),
        decoration: InputDecoration(
          hintText: ref.read(appStringsProvider).searchMedicineToAddHint,
          hintStyle: TextStyle(fontSize: 13.5, color: textMuted),
          prefixIcon: const Icon(Icons.search_rounded, color: Color(0xFF0F766E)),
          suffixIcon: _searchCtrl.text.isNotEmpty
              ? IconButton(
                  icon: const Icon(Icons.close_rounded, size: 18),
                  onPressed: () {
                    _searchCtrl.clear();
                    _onSearchChanged('');
                  },
                )
              : null,
          border: InputBorder.none,
          contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        ),
      ),
    );
  }

  Widget _buildSearchResultsList({
    required bool isDark,
    required Color surfaceColor,
    required Color cardBorder,
    required Color textPrimary,
    required Color textMuted,
    required Color primaryTeal,
  }) {
    return Container(
      margin: const EdgeInsets.only(top: 6),
      constraints: const BoxConstraints(maxHeight: 250),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: cardBorder),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.12),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Material(
        color: surfaceColor,
        borderRadius: BorderRadius.circular(12),
        child: ListView.separated(
          shrinkWrap: true,
          padding: EdgeInsets.zero,
          itemCount: _searchResults.length,
          separatorBuilder: (_, _) => Divider(height: 1, color: cardBorder),
          itemBuilder: (context, idx) {
            final med = _searchResults[idx];
            final ingredients =
                DrugInteractionEngine.extractNormalizedIngredients(med);
            final isAlreadyAdded =
                _selectedMedicines.any((m) => m.medicineId == med.medicineId);

            return ListTile(
              dense: true,
              leading: CircleAvatar(
                radius: 16,
                backgroundColor: isAlreadyAdded
                    ? const Color(0xFFE2E8F0)
                    : primaryTeal.withValues(alpha: 0.12),
                child: Icon(
                  isAlreadyAdded ? Icons.check_rounded : Icons.add_rounded,
                  size: 18,
                  color: isAlreadyAdded ? Colors.grey : primaryTeal,
                ),
              ),
              title: Text(
                med.medicineName,
                style: TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w600,
                  color: textPrimary,
                ),
              ),
              subtitle: Text(
                '${med.companyName} • Active: ${ingredients.join(' + ').toUpperCase()}',
                style: TextStyle(fontSize: 11.5, color: textMuted),
              ),
              trailing: isAlreadyAdded
                  ? const Text(
                      'Added',
                      style: TextStyle(
                        fontSize: 11,
                        color: Colors.grey,
                        fontWeight: FontWeight.bold,
                      ),
                    )
                  : null,
              onTap: () => _addMedicine(med),
            );
          },
        ),
      ),
    );
  }

  Widget _buildQuickAddPills(bool isDark, Color primaryTeal) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Quick Add Catalog References:',
          style: TextStyle(
            fontSize: 11.5,
            fontWeight: FontWeight.w600,
            color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
          ),
        ),
        const SizedBox(height: 6),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: _quickAddBrands.map((brand) {
              return Padding(
                padding: const EdgeInsets.only(right: 6),
                child: ActionChip(
                  visualDensity: VisualDensity.compact,
                  label: Text(
                    '+ $brand',
                    style: TextStyle(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w600,
                      color: isDark ? const Color(0xFF5EEAD4) : primaryTeal,
                    ),
                  ),
                  backgroundColor: isDark
                      ? const Color(0xFF134E4A).withValues(alpha: 0.4)
                      : primaryTeal.withValues(alpha: 0.08),
                  side: BorderSide(
                    color: primaryTeal.withValues(alpha: 0.25),
                  ),
                  onPressed: () {
                    _searchCtrl.text = brand;
                    _performSearch(brand);
                  },
                ),
              );
            }).toList(),
          ),
        ),
      ],
    );
  }

  Widget _buildEmptyQueueCard(bool isDark, Color cardBorder, Color textMuted) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 24, horizontal: 16),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: cardBorder),
      ),
      child: Column(
        children: [
          Icon(Icons.compare_arrows_rounded, size: 38, color: textMuted),
          const SizedBox(height: 8),
          Text(
            'No medicines selected',
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: textMuted,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            'Search or tap a Quick Add pill above to add at least 2 medications.',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 12, color: textMuted),
          ),
        ],
      ),
    );
  }

  Widget _buildSelectedMedicineCard(
    MedicineModel med, {
    required bool isDark,
    required Color surfaceColor,
    required Color cardBorder,
    required Color textPrimary,
    required Color textMuted,
  }) {
    final ingredients = DrugInteractionEngine.extractNormalizedIngredients(med);

    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: surfaceColor,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: cardBorder),
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: const Color(0xFF0F766E).withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(8),
            ),
            child: const Icon(
              Icons.medication_outlined,
              size: 20,
              color: Color(0xFF0F766E),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Flexible(
                      child: Text(
                        med.medicineName,
                        style: TextStyle(
                          fontSize: 13.5,
                          fontWeight: FontWeight.w700,
                          color: textPrimary,
                        ),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                    const SizedBox(width: 6),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 6,
                        vertical: 2,
                      ),
                      decoration: BoxDecoration(
                        color: isDark
                            ? const Color(0xFF334155)
                            : const Color(0xFFF1F5F9),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        med.strength,
                        style: TextStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.bold,
                          color: textMuted,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 2),
                Text(
                  '${med.companyName} • Active: ${ingredients.join(' + ').toUpperCase()}',
                  style: TextStyle(
                    fontSize: 11,
                    color: textMuted,
                  ),
                ),
              ],
            ),
          ),
          IconButton(
            icon: const Icon(Icons.close_rounded, size: 18, color: Colors.grey),
            onPressed: () => _removeMedicine(med.medicineId),
            tooltip: ref.read(appStringsProvider).tooltipRemove,
          ),
        ],
      ),
    );
  }

  Widget _buildSingleMedicineNotice(bool isDark) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : const Color(0xFFFFFBEB),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFFF59E0B).withValues(alpha: 0.4)),
      ),
      child: Row(
        children: [
          const Icon(Icons.info_outline_rounded, color: Color(0xFFD97706), size: 24),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'Add a Second Medicine to Check Interactions',
                  style: TextStyle(
                    fontSize: 13.5,
                    fontWeight: FontWeight.w700,
                    color: Color(0xFFB45309),
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  'Drug-drug interaction screening requires pairwise comparisons. Search and add at least one more medicine to evaluate combination safety.',
                  style: TextStyle(
                    fontSize: 11.5,
                    color: isDark ? const Color(0xFFE2E8F0) : const Color(0xFF78350F),
                    height: 1.35,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInteractionReportView({
    required DrugInteractionReport report,
    required bool isDark,
    required Color surfaceColor,
    required Color cardBorder,
    required Color textPrimary,
    required Color textMuted,
    required Color primaryTeal,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // ── Summary Status Badge ──────────────────────────────────────────
        _buildOverallStatusBanner(report, isDark),

        const SizedBox(height: 14),

        // ── Group 1: Duplicate Ingredient Warnings ───────────────────────
        if (report.duplicateWarnings.isNotEmpty) ...[
          _buildSectionTitle(
            'Duplicate Active Ingredient Warnings (${report.duplicateWarnings.length})',
            const Color(0xFFC2410C),
            Icons.copy_rounded,
          ),
          const SizedBox(height: 8),
          ...report.duplicateWarnings.map(
            (item) => _buildPairResultCard(
              item,
              isDark: isDark,
              surfaceColor: surfaceColor,
              cardBorder: cardBorder,
              textPrimary: textPrimary,
              textMuted: textMuted,
            ),
          ),
          const SizedBox(height: 14),
        ],

        // ── Group 2: Documented Clinical Interactions ────────────────────
        if (report.confirmedInteractions.isNotEmpty) ...[
          _buildSectionTitle(
            'Documented Drug–Drug Interactions (${report.confirmedInteractions.length})',
            const Color(0xFFDC2626),
            Icons.warning_amber_rounded,
          ),
          const SizedBox(height: 8),
          ...report.confirmedInteractions.map(
            (item) => _buildPairResultCard(
              item,
              isDark: isDark,
              surfaceColor: surfaceColor,
              cardBorder: cardBorder,
              textPrimary: textPrimary,
              textMuted: textMuted,
            ),
          ),
          const SizedBox(height: 14),
        ],

        // ── Group 3: Unmapped or Incomplete Pairs ────────────────────────
        if (report.unmappedOrIncompletePairs.isNotEmpty) ...[
          _buildSectionTitle(
            'Uncovered Combinations (${report.unmappedOrIncompletePairs.length})',
            const Color(0xFF64748B),
            Icons.help_outline_rounded,
          ),
          const SizedBox(height: 8),
          ...report.unmappedOrIncompletePairs.map(
            (item) => _buildPairResultCard(
              item,
              isDark: isDark,
              surfaceColor: surfaceColor,
              cardBorder: cardBorder,
              textPrimary: textPrimary,
              textMuted: textMuted,
            ),
          ),
          const SizedBox(height: 14),
        ],

        // ── MedBot Pharmacist Advisory Button ────────────────────────────
        OutlinedButton.icon(
          onPressed: () {
            context.push('/chat');
          },
          icon: const Icon(Icons.smart_toy_outlined, size: 18),
          label: Text(ref.read(appStringsProvider).discussWithMedBot),
          style: OutlinedButton.styleFrom(
            foregroundColor: primaryTeal,
            side: BorderSide(color: primaryTeal.withValues(alpha: 0.4)),
            padding: const EdgeInsets.symmetric(vertical: 13),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildOverallStatusBanner(DrugInteractionReport report, bool isDark) {
    final severity = report.overallSeverity;
    final totalIssues = report.totalAlertsCount;

    Color bannerBg;
    Color borderColor;
    Color titleColor;
    String title;
    String subtitle;

    if (report.duplicateWarnings.isNotEmpty) {
      bannerBg = isDark ? const Color(0xFF431407) : const Color(0xFFFFF7ED);
      borderColor = const Color(0xFFEA580C);
      titleColor = const Color(0xFFC2410C);
      title = 'Duplicate Active Ingredient Alert';
      subtitle =
          'Multiple products contain the exact same active salt. High risk of cumulative overdose.';
    } else if (severity == InteractionSeverity.contraindicated ||
        severity == InteractionSeverity.major) {
      bannerBg = isDark ? const Color(0xFF450A0A) : const Color(0xFFFEF2F2);
      borderColor = const Color(0xFFDC2626);
      titleColor = const Color(0xFFB91C1C);
      title = 'Severe Drug Interaction Risk Detected';
      subtitle =
          '$totalIssues documented clinical interaction alert(s) found in verified medical formularies.';
    } else if (severity == InteractionSeverity.moderate) {
      bannerBg = isDark ? const Color(0xFF451A03) : const Color(0xFFFFFBEB);
      borderColor = const Color(0xFFD97706);
      titleColor = const Color(0xFFB45309);
      title = 'Moderate Clinical Precaution Advised';
      subtitle =
          'Potential timing, monitoring, or absorption interaction identified.';
    } else {
      bannerBg = isDark ? const Color(0xFF1E293B) : const Color(0xFFF8FAFC);
      borderColor = const Color(0xFF64748B);
      titleColor = isDark ? const Color(0xFFE2E8F0) : const Color(0xFF334155);
      title = 'No Documented Pairwise Reference Interactions';
      subtitle =
          'No interactions found in curated database. Incomplete reference data does not guarantee combination safety.';
    }

    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: bannerBg,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: borderColor.withValues(alpha: 0.5), width: 1.2),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(severity.icon, color: titleColor, size: 26),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: TextStyle(
                    fontSize: 14.5,
                    fontWeight: FontWeight.w700,
                    color: titleColor,
                  ),
                ),
                const SizedBox(height: 3),
                Text(
                  subtitle,
                  style: TextStyle(
                    fontSize: 12,
                    color: isDark ? const Color(0xFFCBD5E1) : const Color(0xFF475569),
                    height: 1.35,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionTitle(String title, Color color, IconData icon) {
    return Row(
      children: [
        Icon(icon, size: 16, color: color),
        const SizedBox(width: 6),
        Text(
          title,
          style: TextStyle(
            fontSize: 13.5,
            fontWeight: FontWeight.w700,
            color: color,
          ),
        ),
      ],
    );
  }

  Widget _buildPairResultCard(
    DrugInteractionPairResult result, {
    required bool isDark,
    required Color surfaceColor,
    required Color cardBorder,
    required Color textPrimary,
    required Color textMuted,
  }) {
    final severity = result.severity;

    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: severity == InteractionSeverity.unknown
              ? cardBorder
              : severity.color.withValues(alpha: 0.4),
          width: severity == InteractionSeverity.unknown ? 1 : 1.2,
        ),
      ),
      child: Material(
        color: surfaceColor,
        borderRadius: BorderRadius.circular(12),
        child: ExpansionTile(
          initiallyExpanded: severity != InteractionSeverity.unknown,
          tilePadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 2),
          childrenPadding: const EdgeInsets.fromLTRB(14, 0, 14, 14),
          leading: Container(
            padding: const EdgeInsets.all(6),
            decoration: BoxDecoration(
              color: severity.color.withValues(alpha: 0.12),
              shape: BoxShape.circle,
            ),
            child: Icon(severity.icon, size: 18, color: severity.color),
          ),
          title: Text(
            result.headline,
            style: TextStyle(
              fontSize: 13.5,
              fontWeight: FontWeight.w700,
              color: textPrimary,
            ),
          ),
          subtitle: Row(
            children: [
              Container(
                margin: const EdgeInsets.only(top: 4),
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                decoration: BoxDecoration(
                  color: severity.color.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(4),
                ),
                child: Text(
                  severity.label.toUpperCase(),
                  style: TextStyle(
                    fontSize: 10,
                    fontWeight: FontWeight.bold,
                    color: severity.color,
                  ),
                ),
              ),
            ],
          ),
          children: [
            Divider(height: 16, color: cardBorder),

            // Mechanism
            _buildDetailRow(
              label: 'Pharmacological Mechanism:',
              content: result.mechanism,
              isDark: isDark,
              textMuted: textMuted,
              textPrimary: textPrimary,
            ),
            const SizedBox(height: 8),

            // Clinical Risk
            _buildDetailRow(
              label: 'Potential Clinical Risk:',
              content: result.clinicalRisk,
              isDark: isDark,
              textMuted: textMuted,
              textPrimary: textPrimary,
              contentColor: severity.color,
            ),
            const SizedBox(height: 8),

            // Clinical Management Action
            _buildDetailRow(
              label: 'Recommended Clinical Action:',
              content: result.clinicalManagement,
              isDark: isDark,
              textMuted: textMuted,
              textPrimary: textPrimary,
            ),

            // Evidence Details
            if (result.evidence != null) ...[
              const SizedBox(height: 10),
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: isDark
                      ? const Color(0xFF0F172A)
                      : const Color(0xFFF1F5F9),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Row(
                  children: [
                    Icon(Icons.menu_book_rounded, size: 14, color: textMuted),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        'Evidence: ${result.evidence!.sourceName} (${result.evidence!.citation}) • Review: ${result.evidence!.reviewDate}',
                        style: TextStyle(fontSize: 10.5, color: textMuted),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildDetailRow({
    required String label,
    required String content,
    required bool isDark,
    required Color textMuted,
    required Color textPrimary,
    Color? contentColor,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            color: textMuted,
          ),
        ),
        const SizedBox(height: 2),
        Text(
          content,
          style: TextStyle(
            fontSize: 12,
            height: 1.35,
            color: contentColor ?? textPrimary,
            fontWeight: contentColor != null ? FontWeight.w600 : FontWeight.normal,
          ),
        ),
      ],
    );
  }
}
