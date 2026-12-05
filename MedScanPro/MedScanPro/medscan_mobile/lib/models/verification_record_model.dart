class VerificationRecordModel {
  final String id;
  final String userId;
  final String medicineName;
  final String batchNumber;
  final String riskLevel; // Section 8 code: MANUFACTURER_SUPPORTED, SUSPICIOUS_DETECTED, etc.
  final String? statusLabel; // Human-readable state label
  final String identifier; // QR / Barcode identifier (e.g. PAN-2026-QR)
  final String manufacturer; // Manufacturer or company name
  final String verificationStatus; // Specific status like "Reference matched", "Product Recalled", etc.
  final List<String> reasons; // Verification explanation or warning reasons
  final DateTime verifiedAt;
  final Map<String, String> observedData;
  final Map<String, String> referenceMatch;
  final List<String> unresolvedUncertainty;

  VerificationRecordModel({
    required this.id,
    required this.userId,
    required this.medicineName,
    this.batchNumber = '',
    required this.riskLevel,
    this.statusLabel,
    this.identifier = '',
    this.manufacturer = '',
    this.verificationStatus = '',
    this.reasons = const [],
    required this.verifiedAt,
    this.observedData = const {},
    this.referenceMatch = const {},
    this.unresolvedUncertainty = const [],
  });

  bool get isGreen =>
      riskLevel == 'MANUFACTURER_SUPPORTED' || riskLevel == 'GREEN';

  bool get isRed =>
      riskLevel == 'SUSPICIOUS_DETECTED' || riskLevel == 'RED';

  bool get isAmber =>
      riskLevel == 'REFERENCE_AVAILABLE' ||
      riskLevel == 'LIMITED_VERIFICATION' ||
      riskLevel == 'NO_REFERENCE_FOUND' ||
      riskLevel == 'YELLOW';

  String get displayStatus {
    if (isGreen) {
      return 'Genuine Verified';
    }
    if (isRed) {
      final combined = '${verificationStatus.toLowerCase()} ${(statusLabel ?? '').toLowerCase()} ${reasons.join(' ').toLowerCase()}';
      if (combined.contains('recalled') || combined.contains('recall')) {
        return 'Product Recalled';
      }
      if (combined.contains('expired')) {
        return 'Expired Medication';
      }
      if (combined.contains('anomaly') || combined.contains('high-frequency')) {
        return 'Scan Anomaly';
      }
      if (combined.contains('mismatch')) {
        return 'Mismatch Detected';
      }
      return 'Suspicious Indicators';
    }
    if (isAmber) {
      if (riskLevel == 'NO_REFERENCE_FOUND') {
        return 'Unregistered QR';
      }
      if (riskLevel == 'LIMITED_VERIFICATION') {
        return 'Limited Verification';
      }
      if (riskLevel == 'REFERENCE_AVAILABLE') {
        return 'Reference Available';
      }
      return 'Inspection Advised';
    }
    return 'Status Unknown';
  }

  Map<String, dynamic> toMap() {
    return {
      'userId': userId,
      'medicineName': medicineName,
      'batchNumber': batchNumber,
      'riskLevel': riskLevel,
      'statusLabel': statusLabel ?? _resolveLabel(riskLevel),
      'identifier': identifier,
      'manufacturer': manufacturer,
      'verificationStatus': verificationStatus.isNotEmpty
          ? verificationStatus
          : (statusLabel ?? _resolveLabel(riskLevel)),
      'reasons': reasons,
      'verifiedAt': verifiedAt.toIso8601String(),
      'observedData': observedData,
      'referenceMatch': referenceMatch,
      'unresolvedUncertainty': unresolvedUncertainty,
    };
  }

  static String _resolveLabel(String code) {
    switch (code) {
      case 'MANUFACTURER_SUPPORTED':
        return 'Manufacturer-supported verification';
      case 'REFERENCE_AVAILABLE':
        return 'Reference information available';
      case 'LIMITED_VERIFICATION':
        return 'Limited verification';
      case 'SUSPICIOUS_DETECTED':
        return 'Suspicious indicators detected';
      case 'NO_REFERENCE_FOUND':
        return 'No reference found';
      default:
        return 'Limited verification';
    }
  }

  factory VerificationRecordModel.fromMap(Map<String, dynamic> map, String id) {
    final rawReasons = map['reasons'];
    List<String> parsedReasons = const [];
    if (rawReasons is List) {
      parsedReasons = rawReasons.map((e) => e.toString()).toList();
    }

    return VerificationRecordModel(
      id: id,
      userId: map['userId'] ?? '',
      medicineName: map['medicineName'] ?? '',
      batchNumber: map['batchNumber'] ?? '',
      riskLevel: map['riskLevel'] ?? 'UNKNOWN',
      statusLabel: map['statusLabel'] ?? _resolveLabel(map['riskLevel'] ?? ''),
      identifier: map['identifier'] ?? '',
      manufacturer: map['manufacturer'] ?? '',
      verificationStatus: map['verificationStatus'] ?? '',
      reasons: parsedReasons,
      verifiedAt: map['verifiedAt'] != null
          ? DateTime.tryParse(map['verifiedAt'].toString()) ?? DateTime.now()
          : DateTime.now(),
      observedData: map['observedData'] != null
          ? Map<String, String>.from(map['observedData'])
          : const {},
      referenceMatch: map['referenceMatch'] != null
          ? Map<String, String>.from(map['referenceMatch'])
          : const {},
      unresolvedUncertainty: map['unresolvedUncertainty'] != null
          ? List<String>.from(map['unresolvedUncertainty'])
          : const [],
    );
  }
}
