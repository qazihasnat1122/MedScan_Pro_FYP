import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../providers/scan_providers.dart';
import '../../repositories/medicine_lookup_repository.dart';
import '../../providers/app_settings_providers.dart';

class SameSaltFinderScreen extends ConsumerStatefulWidget {
  final String? initialSalt;
  const SameSaltFinderScreen({super.key, this.initialSalt});

  @override
  ConsumerState<SameSaltFinderScreen> createState() =>
      _SameSaltFinderScreenState();
}

class _SameSaltFinderScreenState extends ConsumerState<SameSaltFinderScreen> {
  final TextEditingController _searchCtrl = TextEditingController();
  SameSaltResult? _searchResult;
  bool _isLoading = false;
  String? _searchedQuery;
  String? _errorMessage;

  final List<String> _quickSearches = [
    'Panadol',
    'Augmentin',
    'Glucophage',
    'Voltral',
    'Disprin',
    'Brufen',
    'Paracetamol',
  ];

  @override
  void initState() {
    super.initState();
    final scanData = ref.read(scanStateProvider);
    final saltToUse =
        widget.initialSalt ??
        (scanData.extractedGenericSalt.isNotEmpty
            ? scanData.extractedGenericSalt
            : (scanData.extractedName.isNotEmpty
                  ? scanData.extractedName
                  : ''));
    if (saltToUse.isNotEmpty) {
      _searchCtrl.text = saltToUse;
      _performSearch(saltToUse);
    } else {
      _searchCtrl.text = 'Panadol';
      _performSearch('Panadol');
    }
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _performSearch(String query) async {
    final clean = query.trim();
    if (clean.isEmpty) return;

    setState(() {
      _isLoading = true;
      _errorMessage = null;
      _searchedQuery = clean;
    });

    try {
      final repo = ref.read(medicineLookupProvider);
      final result = await repo.findSameSaltAlternatives(clean);
      if (mounted) {
        setState(() {
          _searchResult = result;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (kDebugMode) {
        debugPrint(
          '[MedScan Debug] Search error in SameSaltFinder: ${e.runtimeType}',
        );
      }
      if (mounted) {
        setState(() {
          _errorMessage = 'Unable to reach local Firestore medicine registry';
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    const primaryTeal = Color(0xFF00897B);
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

    final res = _searchResult;
    final exact = res?.exactMatches ?? [];
    final other = res?.otherFormulations ?? [];
    final totalCount = (res?.totalCount ?? 0);

    return Scaffold(
      backgroundColor: Theme.of(context).scaffoldBackgroundColor,
      appBar: AppBar(
        title: const Text(
          'Same-Salt Alternative Finder',
          style: TextStyle(fontWeight: FontWeight.bold, fontSize: 17),
        ),
        elevation: 0,
      ),
      body: SafeArea(
        child: GestureDetector(
          onTap: () => FocusScope.of(context).unfocus(),
          behavior: HitTestBehavior.translucent,
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 720),
              child: Column(
                children: [
                  // 1. Search Bar & Quick Suggestion Chips
                  Container(
                    padding: const EdgeInsets.all(16),
                    color: cardBg,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        TextField(
                          controller: _searchCtrl,
                          decoration: InputDecoration(
                            hintText:
                                'Search brand or active salt (e.g. Panadol, Paracetamol)...',
                            hintStyle: TextStyle(fontSize: 13, color: textMuted),
                            prefixIcon: const Icon(
                              Icons.search,
                              color: primaryTeal,
                              size: 20,
                            ),
                            suffixIcon: IconButton(
                              icon: const Icon(
                                Icons.arrow_forward_rounded,
                                color: primaryTeal,
                              ),
                              onPressed: () => _performSearch(_searchCtrl.text),
                            ),
                            filled: true,
                            fillColor: isDark
                                ? const Color(0xFF1E293B)
                                : const Color(0xFFF1F5F9),
                            contentPadding: const EdgeInsets.symmetric(
                              horizontal: 16,
                              vertical: 12,
                            ),
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(12),
                              borderSide: BorderSide.none,
                            ),
                          ),
                          onSubmitted: _performSearch,
                        ),
                        const SizedBox(height: 10),
                        SingleChildScrollView(
                          scrollDirection: Axis.horizontal,
                          child: Row(
                            children: _quickSearches.map((item) {
                              final isSelected =
                                  _searchedQuery?.toLowerCase() ==
                                  item.toLowerCase();
                              return Padding(
                                padding: const EdgeInsets.only(right: 8),
                                child: ActionChip(
                                  label: Text(
                                    item,
                                    style: TextStyle(
                                      fontSize: 11.5,
                                      color: isSelected
                                          ? Colors.white
                                          : primaryTeal,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                  backgroundColor: isSelected
                                      ? primaryTeal
                                      : primaryTeal.withValues(alpha: 0.08),
                                  side: BorderSide(
                                    color: isSelected
                                        ? Colors.transparent
                                        : primaryTeal.withValues(alpha: 0.2),
                                  ),
                                  onPressed: () {
                                    _searchCtrl.text = item;
                                    _performSearch(item);
                                  },
                                ),
                              );
                            }).toList(),
                          ),
                        ),
                      ],
                    ),
                  ),

                  // 2. Clinical Substitution Notice
                  Container(
                    margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 10,
                    ),
                    decoration: BoxDecoration(
                      color: isDark
                          ? const Color(0xFF1E293B)
                          : const Color(0xFFF1F5F9),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: borderColor),
                    ),
                    child: Row(
                      children: [
                        const Icon(
                          Icons.info_outline_rounded,
                          size: 16,
                          color: Color(0xFF087F8C),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            'Always confirm brand substitutions with your doctor or pharmacist.',
                            style: TextStyle(
                              fontSize: 12,
                              color: textPrimary,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),

                  // 3. Search Results or Responsive States
                  Expanded(
                    child: _buildMainContent(
                      context,
                      res,
                      exact,
                      other,
                      totalCount,
                      cardBg,
                      borderColor,
                      textPrimary,
                      textMuted,
                      primaryTeal,
                      isDark,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildMainContent(
    BuildContext context,
    SameSaltResult? res,
    List<SameSaltCandidate> exact,
    List<SameSaltCandidate> other,
    int totalCount,
    Color cardBg,
    Color borderColor,
    Color textPrimary,
    Color textMuted,
    Color primaryTeal,
    bool isDark,
  ) {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    // State D: Firestore or network error where no medicine could be resolved
    if (_errorMessage != null ||
        (res != null &&
            res.hasNetworkOrFirestoreError &&
            res.sourceMedicine == null &&
            totalCount == 0)) {
      return _buildConnectionErrorCard(textPrimary, textMuted, primaryTeal);
    }

    if (res == null) {
      return const SizedBox.shrink();
    }

    // State B: Medicine found, zero alternatives available
    if (res.sourceMedicine != null && totalCount == 0) {
      return ListView(
        keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
        padding: const EdgeInsets.all(16),
        children: [
          _buildSaltSummaryBanner(res, primaryTeal, textPrimary, textMuted),
          const SizedBox(height: 4),
          _buildZeroAlternativesCard(
            context,
            res,
            cardBg,
            borderColor,
            textPrimary,
            textMuted,
            primaryTeal,
            isDark,
          ),
        ],
      );
    }

    // State C: Medicine not found
    if (res.sourceMedicine == null && totalCount == 0) {
      return _buildNotFoundCard(textPrimary, textMuted);
    }

    // State A: Medicine found, alternatives available (totalCount > 0)
    return ListView(
      keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
      padding: const EdgeInsets.all(16),
      children: [
        _buildSaltSummaryBanner(res, primaryTeal, textPrimary, textMuted),
        const SizedBox(height: 10),
        if (exact.isNotEmpty) ...[
          Padding(
            padding: const EdgeInsets.only(left: 4, bottom: 8, top: 4),
            child: Row(
              children: [
                const Icon(
                  Icons.check_circle_outline_rounded,
                  size: 16,
                  color: Color(0xFF10B981),
                ),
                const SizedBox(width: 6),
                Text(
                  'Matching Strength & Form Alternatives (${exact.length})',
                  style: TextStyle(
                    fontWeight: FontWeight.w700,
                    fontSize: 13,
                    color: textPrimary,
                  ),
                ),
              ],
            ),
          ),
          ...exact.map(
            (c) => _buildMedicineCard(
              context,
              c,
              cardBg,
              borderColor,
              textPrimary,
              textMuted,
              isExact: true,
            ),
          ),
          const SizedBox(height: 10),
        ],
        if (other.isNotEmpty) ...[
          Padding(
            padding: const EdgeInsets.only(left: 4, bottom: 8, top: 4),
            child: Row(
              children: [
                const Icon(
                  Icons.tune_rounded,
                  size: 16,
                  color: Color(0xFF0284C7),
                ),
                const SizedBox(width: 6),
                Text(
                  'Alternative Strengths & Forms (${other.length})',
                  style: TextStyle(
                    fontWeight: FontWeight.w700,
                    fontSize: 13,
                    color: textPrimary,
                  ),
                ),
              ],
            ),
          ),
          ...other.map(
            (c) => _buildMedicineCard(
              context,
              c,
              cardBg,
              borderColor,
              textPrimary,
              textMuted,
              isExact: false,
            ),
          ),
        ],
      ],
    );
  }

  Widget _buildSaltSummaryBanner(
    SameSaltResult res,
    Color primaryTeal,
    Color textPrimary,
    Color textMuted,
  ) {
    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: primaryTeal.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(
          color: primaryTeal.withValues(alpha: 0.2),
        ),
      ),
      child: Row(
        children: [
          Icon(
            Icons.science_outlined,
            color: primaryTeal,
            size: 18,
          ),
          const SizedBox(width: 8),
          Expanded(
            child: RichText(
              text: TextSpan(
                text: 'Active Salt: ',
                style: TextStyle(
                  color: textMuted,
                  fontSize: 12,
                ),
                children: [
                  TextSpan(
                    text: res.activeSalt,
                    style: TextStyle(
                      color: primaryTeal,
                      fontWeight: FontWeight.bold,
                      fontSize: 12.5,
                    ),
                  ),
                  if (res.sourceMedicine != null) ...[
                    const TextSpan(
                      text: ' • Reference: ',
                    ),
                    TextSpan(
                      text: res.sourceMedicine!.brandName,
                      style: TextStyle(
                        color: textPrimary,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ),
          if (res.sourceMedicine != null && res.isSourceFromFirestore) ...[
            const SizedBox(width: 6),
            Container(
              padding: const EdgeInsets.symmetric(
                horizontal: 7,
                vertical: 2.5,
              ),
              decoration: BoxDecoration(
                color: const Color(0xFF2563EB).withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(6),
              ),
              child: const Text(
                'Verified Registry',
                style: TextStyle(
                  color: Color(0xFF2563EB),
                  fontSize: 10.5,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildZeroAlternativesCard(
    BuildContext context,
    SameSaltResult res,
    Color cardBg,
    Color borderColor,
    Color textPrimary,
    Color textMuted,
    Color primaryTeal,
    bool isDark,
  ) {
    final med = res.sourceMedicine!;
    final registryLabel = res.isSourceFromFirestore
        ? 'local approved medicine registry'
        : 'reference formulary';

    final message =
        '${med.brandName} (${med.genericName} ${med.strength} ${med.dosageForm}) was found in the $registryLabel. No other matching alternatives are currently available in the loaded registry or reference formulary.';

    return Card(
      elevation: 0,
      color: cardBg,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(14),
        side: BorderSide(
          color: primaryTeal.withValues(alpha: 0.35),
        ),
      ),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: primaryTeal.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Icon(
                    Icons.check_circle_outline_rounded,
                    color: primaryTeal,
                    size: 22,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Medicine Found — No Alternatives Available',
                        style: TextStyle(
                          fontWeight: FontWeight.bold,
                          fontSize: 14.5,
                          color: textPrimary,
                        ),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        res.isSourceFromFirestore
                            ? 'Verified Approved Medicine Record'
                            : 'Reference Formulary Record',
                        style: TextStyle(
                          color: textMuted,
                          fontSize: 12,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 14),
            Text(
              message,
              style: TextStyle(
                color: textPrimary,
                fontSize: 13,
                height: 1.45,
              ),
            ),
            const Divider(height: 24),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _buildBadge(
                  Icons.medication_outlined,
                  '${med.dosageForm} • ${med.strength}',
                  textMuted,
                ),
                if (med.companyName.isNotEmpty || med.manufacturerId.isNotEmpty)
                  _buildBadge(
                    Icons.business_outlined,
                    med.companyName.isNotEmpty
                        ? med.companyName
                        : med.manufacturerId,
                    textMuted,
                  ),
                if (med.registrationInfo.isNotEmpty)
                  _buildBadge(
                    Icons.tag_rounded,
                    'Reg: ${med.registrationInfo}',
                    textMuted,
                  ),
                _buildBadge(
                  Icons.verified_outlined,
                  res.isSourceFromFirestore
                      ? 'Approved Product Record'
                      : 'Reference Formulary Benchmark',
                  res.isSourceFromFirestore
                      ? const Color(0xFF10B981)
                      : textMuted,
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildNotFoundCard(
    Color textPrimary,
    Color textMuted,
  ) {
    return Center(
      child: SingleChildScrollView(
        keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.search_off_rounded,
              size: 52,
              color: textMuted,
            ),
            const SizedBox(height: 12),
            Text(
              'Medicine or Salt Not Found',
              style: TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 15.5,
                color: textPrimary,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            Text(
              'No matching medicine or salt was found in the available dataset. Please check the spelling.',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: textMuted,
                fontSize: 12.5,
                height: 1.4,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildConnectionErrorCard(
    Color textPrimary,
    Color textMuted,
    Color primaryTeal,
  ) {
    return Center(
      child: SingleChildScrollView(
        keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(
              Icons.cloud_off_outlined,
              size: 52,
              color: Color(0xFFEF4444),
            ),
            const SizedBox(height: 12),
            Text(
              'Database Connection Error',
              style: TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 15.5,
                color: textPrimary,
              ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 8),
            Text(
              'Unable to reach the local Firestore medicine registry. Offline reference data was searched, but no matching medicine was found. Please verify that the local Firebase Emulator Suite is running.',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: textMuted,
                fontSize: 12.5,
                height: 1.4,
              ),
            ),
            const SizedBox(height: 16),
            ElevatedButton.icon(
              icon: const Icon(Icons.refresh_rounded, size: 18),
              label: Text(ref.read(appStringsProvider).retrySearch),
              style: ElevatedButton.styleFrom(
                backgroundColor: primaryTeal,
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
              onPressed: () => _performSearch(_searchCtrl.text),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMedicineCard(
    BuildContext context,
    SameSaltCandidate candidate,
    Color cardBg,
    Color borderColor,
    Color textPrimary,
    Color textMuted, {
    required bool isExact,
  }) {
    final med = candidate.medicine;
    final isVerified = candidate.isVerifiedRegistry;

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      color: cardBg,
      elevation: 0,
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(14),
        side: BorderSide(
          color: isExact
              ? const Color(0xFF10B981).withValues(alpha: 0.4)
              : borderColor,
        ),
      ),
      child: InkWell(
        borderRadius: BorderRadius.circular(14),
        onTap: () => _showCandidateDetails(context, candidate, isExact: isExact),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  Expanded(
                    child: Text(
                      med.medicineName,
                      style: TextStyle(
                        fontWeight: FontWeight.w800,
                        fontSize: 15.5,
                        color: textPrimary,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 10,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: const Color(0xFF00897B).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: const Color(0xFF00897B).withValues(alpha: 0.3),
                      ),
                    ),
                    child: Text(
                      med.referencePrice > 0
                          ? 'Rs. ${med.referencePrice.toStringAsFixed(0)}'
                          : 'Ref Price N/A',
                      style: const TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 12,
                        color: Color(0xFF00897B),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  // Match badge: strict compliance, never using "Exact Bioequivalent Match"
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 7,
                      vertical: 3,
                    ),
                    decoration: BoxDecoration(
                      color: isExact
                          ? const Color(0xFF10B981).withValues(alpha: 0.15)
                          : const Color(0xFF0284C7).withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      isExact
                          ? 'Same Ingredient & Strength'
                          : 'Same Active Ingredient',
                      style: TextStyle(
                        color: isExact
                            ? const Color(0xFF059669)
                            : const Color(0xFF0284C7),
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  // Prominent Source Badge: Verified Registry vs Reference Formulary
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 7,
                      vertical: 3,
                    ),
                    decoration: BoxDecoration(
                      color: isVerified
                          ? const Color(0xFF2563EB).withValues(alpha: 0.12)
                          : const Color(0xFF7C3AED).withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          isVerified
                              ? Icons.verified_outlined
                              : Icons.menu_book_outlined,
                          size: 11.5,
                          color: isVerified
                              ? const Color(0xFF2563EB)
                              : const Color(0xFF7C3AED),
                        ),
                        const SizedBox(width: 4),
                        Text(
                          isVerified ? 'Verified Registry' : 'Reference Formulary',
                          style: TextStyle(
                            color: isVerified
                                ? const Color(0xFF2563EB)
                                : const Color(0xFF7C3AED),
                            fontSize: 10.5,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                'Active Salt: ${med.genericName}',
                style: TextStyle(
                  color: textMuted,
                  fontSize: 12,
                  fontWeight: FontWeight.w600,
                ),
              ),
              const Divider(height: 18),
              Row(
                children: [
                  Expanded(
                    child: _buildBadge(
                      Icons.business_outlined,
                      med.companyName.isNotEmpty
                          ? med.companyName
                          : (med.manufacturerId.isNotEmpty
                              ? med.manufacturerId
                              : 'Not recorded'),
                      textMuted,
                    ),
                  ),
                  const SizedBox(width: 8),
                  _buildBadge(
                    Icons.medication_outlined,
                    '${med.dosageForm} • ${med.strength}',
                    textMuted,
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: Text(
                      'Evidence: ${candidate.evidenceSource}',
                      style: TextStyle(
                        color: textMuted,
                        fontSize: 11,
                        fontWeight: FontWeight.w500,
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ),
                  const Icon(
                    Icons.chevron_right_rounded,
                    size: 18,
                    color: Color(0xFF00897B),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showCandidateDetails(
    BuildContext context,
    SameSaltCandidate candidate, {
    required bool isExact,
  }) {
    final med = candidate.medicine;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isVerified = candidate.isVerifiedRegistry;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) {
        return Container(
          constraints: BoxConstraints(
            maxHeight: MediaQuery.of(ctx).size.height * 0.88,
          ),
          decoration: BoxDecoration(
            color: isDark ? const Color(0xFF0F172A) : Colors.white,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
          ),
          child: SafeArea(
            top: false,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // Top drag handle
                Container(
                  margin: const EdgeInsets.only(top: 10, bottom: 8),
                  width: 36,
                  height: 4,
                  decoration: BoxDecoration(
                    color: Colors.grey.withValues(alpha: 0.4),
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
                Flexible(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Title row & Source badge
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    med.medicineName,
                                    style: TextStyle(
                                      fontSize: 19,
                                      fontWeight: FontWeight.w800,
                                      color: isDark ? Colors.white : const Color(0xFF0F172A),
                                    ),
                                  ),
                                  if (med.brandName.isNotEmpty &&
                                      med.brandName != med.medicineName) ...[
                                    const SizedBox(height: 2),
                                    Text(
                                      'Brand: ${med.brandName}',
                                      style: TextStyle(
                                        fontSize: 13,
                                        fontWeight: FontWeight.w600,
                                        color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B),
                                      ),
                                    ),
                                  ],
                                ],
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                              decoration: BoxDecoration(
                                color: isVerified
                                    ? const Color(0xFF2563EB).withValues(alpha: 0.12)
                                    : const Color(0xFF7C3AED).withValues(alpha: 0.12),
                                borderRadius: BorderRadius.circular(8),
                                border: Border.all(
                                  color: isVerified
                                      ? const Color(0xFF2563EB).withValues(alpha: 0.3)
                                      : const Color(0xFF7C3AED).withValues(alpha: 0.3),
                                ),
                              ),
                              child: Text(
                                isVerified ? 'Verified Registry' : 'Reference Formulary',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: isVerified ? const Color(0xFF2563EB) : const Color(0xFF7C3AED),
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 14),

                        // Match Explanation Banner
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: isExact
                                ? const Color(0xFF10B981).withValues(alpha: 0.08)
                                : const Color(0xFF0284C7).withValues(alpha: 0.08),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: isExact
                                  ? const Color(0xFF10B981).withValues(alpha: 0.25)
                                  : const Color(0xFF0284C7).withValues(alpha: 0.25),
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  Icon(
                                    isExact ? Icons.check_circle_outline : Icons.info_outline,
                                    size: 16,
                                    color: isExact ? const Color(0xFF059669) : const Color(0xFF0284C7),
                                  ),
                                  const SizedBox(width: 6),
                                  Text(
                                    isExact ? 'Same Ingredient & Strength' : 'Same Active Ingredient',
                                    style: TextStyle(
                                      fontWeight: FontWeight.w800,
                                      fontSize: 12.5,
                                      color: isExact ? const Color(0xFF059669) : const Color(0xFF0284C7),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 6),
                              Text(
                                'Matching active ingredients and labeled strength indicate a pharmaceutical alternative formulation; this does not prove bioequivalence or direct clinical interchangeability. Consult a qualified physician or pharmacist before substituting medication.',
                                style: TextStyle(
                                  fontSize: 11,
                                  height: 1.4,
                                  color: isDark ? const Color(0xFFCBD5E1) : const Color(0xFF334155),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 14),

                        // Specifications Card
                        Container(
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: isDark ? const Color(0xFF1E293B) : const Color(0xFFF8FAFC),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: isDark ? const Color(0xFF334155) : const Color(0xFFE2E8F0),
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                'PRODUCT SPECIFICATIONS',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w800,
                                  letterSpacing: 0.5,
                                  color: Color(0xFF00897B),
                                ),
                              ),
                              const SizedBox(height: 8),
                              _buildDetailRow('Active Ingredient', med.genericName),
                              _buildDetailRow('Strength', med.strength.isNotEmpty ? med.strength : 'Not recorded'),
                              _buildDetailRow('Dosage Form', med.dosageForm.isNotEmpty ? med.dosageForm : 'Not recorded'),
                              _buildDetailRow(
                                'Manufacturer',
                                med.companyName.isNotEmpty
                                    ? med.companyName
                                    : (med.manufacturerId.isNotEmpty ? med.manufacturerId : 'Not recorded'),
                              ),
                              _buildDetailRow(
                                'Registration / Ref',
                                med.registrationInfo.isNotEmpty ? med.registrationInfo : 'Not recorded',
                              ),
                              _buildDetailRow(
                                'Reference Price',
                                med.referencePrice > 0 ? 'Rs. ${med.referencePrice.toStringAsFixed(0)}' : 'Not recorded',
                              ),
                              _buildDetailRow(
                                'Packaging / Pack Size',
                                med.packSize.isNotEmpty ? med.packSize : 'Not recorded',
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 12),

                        // Expandable Clinical Information Accordion
                        Theme(
                          data: Theme.of(ctx).copyWith(dividerColor: Colors.transparent),
                          child: ExpansionTile(
                            tilePadding: EdgeInsets.zero,
                            childrenPadding: const EdgeInsets.only(bottom: 8),
                            title: const Text(
                              'Additional Clinical Details',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: Color(0xFF00897B),
                              ),
                            ),
                            children: [
                              _buildDetailRow('Indications', med.indications.isNotEmpty ? med.indications : 'Not recorded'),
                              _buildDetailRow('Precautions', med.precautions.isNotEmpty ? med.precautions : 'Not recorded'),
                              _buildDetailRow('Storage', med.storageCondition.isNotEmpty ? med.storageCondition : 'Not recorded'),
                              if (med.description.isNotEmpty)
                                _buildDetailRow('Clinical Notes', med.description),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                // Bottom Done Button
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                  child: SizedBox(
                    width: double.infinity,
                    height: 48,
                    child: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF00897B),
                        foregroundColor: Colors.white,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                        elevation: 0,
                      ),
                      onPressed: () => Navigator.of(ctx).pop(),
                      child: const Text(
                        'Done',
                        style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Widget _buildDetailRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 130,
            child: Text(
              label,
              style: const TextStyle(
                fontSize: 11.5,
                fontWeight: FontWeight.w600,
                color: Color(0xFF64748B),
              ),
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBadge(IconData icon, String text, Color textMuted) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 14, color: textMuted),
        const SizedBox(width: 4),
        Flexible(
          child: Text(
            text,
            style: TextStyle(
              fontSize: 11.5,
              color: textMuted,
              fontWeight: FontWeight.w500,
            ),
            overflow: TextOverflow.ellipsis,
          ),
        ),
      ],
    );
  }
}
