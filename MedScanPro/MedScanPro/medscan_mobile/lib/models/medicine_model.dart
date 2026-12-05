class MedicineModel {
  final String medicineId;
  final String manufacturerId;
  final String companyName;
  final String brandName;
  final String medicineName;
  final String genericName;
  final String strength;
  final String dosageForm;
  final String registrationInfo;
  final double referencePrice;
  final String packSize;
  final String indications;
  final String storageCondition;
  final String precautions;
  final String description;
  final String status;
  final String catalogType;
  final bool isVerifiedRegistry;
  final DateTime createdAt;
  final DateTime updatedAt;

  MedicineModel({
    required this.medicineId,
    required this.manufacturerId,
    this.companyName = '',
    this.brandName = '',
    required this.medicineName,
    required this.genericName,
    required this.strength,
    required this.dosageForm,
    required this.registrationInfo,
    required this.referencePrice,
    this.packSize = '',
    this.indications = '',
    this.storageCondition = '',
    this.precautions = '',
    required this.description,
    required this.status,
    this.catalogType = 'verified_registry',
    this.isVerifiedRegistry = true,
    required this.createdAt,
    required this.updatedAt,
  });

  factory MedicineModel.fromMap(Map<String, dynamic> data, String id) {
    final catType = (data['catalogType'] ?? 'verified_registry').toString();
    final bool isVerified = data['isVerifiedRegistry'] is bool
        ? data['isVerifiedRegistry'] as bool
        : (catType != 'reference_catalog');

    return MedicineModel(
      medicineId: id,
      manufacturerId: data['manufacturerId'] ?? '',
      companyName: data['companyName'] ?? '',
      brandName: data['brandName'] ?? '',
      medicineName: data['medicineName'] ?? '',
      genericName: data['genericName'] ?? '',
      strength: data['strength'] ?? '',
      dosageForm: data['dosageForm'] ?? '',
      registrationInfo: data['registrationInfo'] ?? '',
      referencePrice: (data['referencePrice'] ?? 0.0).toDouble(),
      packSize: data['packSize'] ?? '',
      indications: data['indications'] ?? '',
      storageCondition: data['storageCondition'] ?? '',
      precautions: data['precautions'] ?? '',
      description: data['description'] ?? '',
      status: data['status'] ?? 'pending',
      catalogType: catType,
      isVerifiedRegistry: isVerified,
      createdAt: _safeDateTime(data['createdAt']),
      updatedAt: _safeDateTime(data['updatedAt']),
    );
  }

  static DateTime _safeDateTime(dynamic val) {
    if (val == null) return DateTime.now();
    if (val is DateTime) return val;
    try {
      final dynamic dyn = val;
      if (dyn.toDate != null && dyn.toDate is Function) {
        return dyn.toDate() as DateTime;
      }
    } catch (_) {}
    try {
      return DateTime.parse(val.toString());
    } catch (_) {
      return DateTime.now();
    }
  }

  Map<String, dynamic> toMap() {
    return {
      'manufacturerId': manufacturerId,
      'companyName': companyName,
      'brandName': brandName,
      'medicineName': medicineName,
      'genericName': genericName,
      'strength': strength,
      'dosageForm': dosageForm,
      'registrationInfo': registrationInfo,
      'referencePrice': referencePrice,
      'packSize': packSize,
      'indications': indications,
      'storageCondition': storageCondition,
      'precautions': precautions,
      'description': description,
      'status': status,
      'catalogType': catalogType,
      'isVerifiedRegistry': isVerifiedRegistry,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
    };
  }
}
