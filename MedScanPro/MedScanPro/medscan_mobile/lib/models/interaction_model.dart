import 'package:flutter/material.dart';
import 'medicine_model.dart';

/// Clinical severity tier for drug-drug interactions and duplication risks.
enum InteractionSeverity {
  /// Red: Highly dangerous combination. Must be avoided or discontinued.
  contraindicated,

  /// Orange-Red: Significant risk of adverse outcome; close monitoring or alternative needed.
  major,

  /// Amber: Moderate clinical significance; dosage adjustment, timing separation, or monitoring required.
  moderate,

  /// Blue: Minor clinical significance; low frequency or mild symptoms.
  minor,

  /// Deep Orange: Multiple products containing the exact same active salt. High risk of cumulative toxicity.
  duplicateIngredient,

  /// Slate / Gray: Incomplete profile or no established clinical rule in reference database.
  unknown,
}

extension InteractionSeverityExtension on InteractionSeverity {
  String get label {
    switch (this) {
      case InteractionSeverity.contraindicated:
        return 'Contraindicated';
      case InteractionSeverity.major:
        return 'Major Risk';
      case InteractionSeverity.moderate:
        return 'Moderate Advisory';
      case InteractionSeverity.minor:
        return 'Minor Precaution';
      case InteractionSeverity.duplicateIngredient:
        return 'Duplicate Ingredient';
      case InteractionSeverity.unknown:
        return 'Information Incomplete';
    }
  }

  Color get color {
    switch (this) {
      case InteractionSeverity.contraindicated:
        return const Color(0xFFDC2626); // Red 600
      case InteractionSeverity.major:
        return const Color(0xFFEA580C); // Orange 600
      case InteractionSeverity.moderate:
        return const Color(0xFFD97706); // Amber 600
      case InteractionSeverity.minor:
        return const Color(0xFF2563EB); // Blue 600
      case InteractionSeverity.duplicateIngredient:
        return const Color(0xFFC2410C); // Dark Orange
      case InteractionSeverity.unknown:
        return const Color(0xFF64748B); // Slate 500
    }
  }

  IconData get icon {
    switch (this) {
      case InteractionSeverity.contraindicated:
        return Icons.dangerous_rounded;
      case InteractionSeverity.major:
        return Icons.warning_rounded;
      case InteractionSeverity.moderate:
        return Icons.error_outline_rounded;
      case InteractionSeverity.minor:
        return Icons.info_outline_rounded;
      case InteractionSeverity.duplicateIngredient:
        return Icons.copy_rounded;
      case InteractionSeverity.unknown:
        return Icons.help_outline_rounded;
    }
  }
}

/// Traceable evidence source for a drug-drug interaction rule.
class InteractionEvidence {
  final String sourceName;
  final String citation;
  final String reviewDate;
  final String? monographReference;

  const InteractionEvidence({
    required this.sourceName,
    required this.citation,
    required this.reviewDate,
    this.monographReference,
  });
}

/// Curated, evidence-based interaction rule between two normalized active ingredients.
class DrugInteractionRule {
  final String ruleId;
  final String ingredientA;
  final String ingredientB;
  final InteractionSeverity severity;
  final String title;
  final String mechanism;
  final String clinicalRisk;
  final String clinicalManagement;
  final InteractionEvidence evidence;

  const DrugInteractionRule({
    required this.ruleId,
    required this.ingredientA,
    required this.ingredientB,
    required this.severity,
    required this.title,
    required this.mechanism,
    required this.clinicalRisk,
    required this.clinicalManagement,
    required this.evidence,
  });

  /// Evaluates if two normalized ingredients match this rule in either order.
  bool matches(String ing1, String ing2) {
    return (ingredientA == ing1 && ingredientB == ing2) ||
        (ingredientA == ing2 && ingredientB == ing1);
  }
}

/// Evaluated pairwise interaction result between two specific medicines.
class DrugInteractionPairResult {
  final MedicineModel medicineA;
  final MedicineModel medicineB;
  final String ingredientA;
  final String ingredientB;
  final bool isDuplicateIngredient;
  final DrugInteractionRule? matchedRule;
  final InteractionSeverity severity;
  final String headline;
  final String mechanism;
  final String clinicalRisk;
  final String clinicalManagement;
  final InteractionEvidence? evidence;

  const DrugInteractionPairResult({
    required this.medicineA,
    required this.medicineB,
    required this.ingredientA,
    required this.ingredientB,
    this.isDuplicateIngredient = false,
    this.matchedRule,
    required this.severity,
    required this.headline,
    required this.mechanism,
    required this.clinicalRisk,
    required this.clinicalManagement,
    this.evidence,
  });
}

/// Complete interaction screening report evaluated across all selected medicines.
class DrugInteractionReport {
  final List<MedicineModel> selectedMedicines;
  final List<DrugInteractionPairResult> duplicateWarnings;
  final List<DrugInteractionPairResult> confirmedInteractions;
  final List<DrugInteractionPairResult> unmappedOrIncompletePairs;
  final DateTime evaluatedAt;
  final String educationalDisclaimer;

  const DrugInteractionReport({
    required this.selectedMedicines,
    this.duplicateWarnings = const [],
    this.confirmedInteractions = const [],
    this.unmappedOrIncompletePairs = const [],
    required this.evaluatedAt,
    required this.educationalDisclaimer,
  });

  bool get isEmpty =>
      duplicateWarnings.isEmpty &&
      confirmedInteractions.isEmpty &&
      unmappedOrIncompletePairs.isEmpty;

  bool get hasHighRisk =>
      duplicateWarnings.isNotEmpty ||
      confirmedInteractions.any(
        (i) =>
            i.severity == InteractionSeverity.contraindicated ||
            i.severity == InteractionSeverity.major,
      );

  bool get hasModerateRisk => confirmedInteractions.any(
    (i) => i.severity == InteractionSeverity.moderate,
  );

  int get totalAlertsCount =>
      duplicateWarnings.length + confirmedInteractions.length;

  /// Overall classification of the evaluated multi-drug profile.
  InteractionSeverity get overallSeverity {
    if (duplicateWarnings.isNotEmpty) {
      if (confirmedInteractions.any(
        (i) => i.severity == InteractionSeverity.contraindicated,
      )) {
        return InteractionSeverity.contraindicated;
      }
      return InteractionSeverity.duplicateIngredient;
    }
    if (confirmedInteractions.isEmpty) {
      return unmappedOrIncompletePairs.isNotEmpty
          ? InteractionSeverity.unknown
          : InteractionSeverity.minor;
    }
    if (confirmedInteractions.any(
      (i) => i.severity == InteractionSeverity.contraindicated,
    )) {
      return InteractionSeverity.contraindicated;
    }
    if (confirmedInteractions.any(
      (i) => i.severity == InteractionSeverity.major,
    )) {
      return InteractionSeverity.major;
    }
    if (confirmedInteractions.any(
      (i) => i.severity == InteractionSeverity.moderate,
    )) {
      return InteractionSeverity.moderate;
    }
    return InteractionSeverity.minor;
  }
}
