enum AppLanguage { en, ur }

/// Comprehensive localization strings for MedScan Pro.
/// Provides medical-grade English and natural, professional Urdu strings
/// for all screens, navigation items, dialogs, buttons, and notifications.
///
/// NOTE: Authoritative database entities (medicine brand names, salts,
/// batch numbers, barcode digits, and manufacturer registry names) are
/// intentionally kept unaltered from Firestore data.
class AppStrings {
  final AppLanguage language;
  AppStrings(this.language);

  bool get isUrdu => language == AppLanguage.ur;

  // ── General & Common ──────────────────────────────────────────────────────
  String get appTitle => isUrdu ? 'میڈ اسکین پرو' : 'MedScan Pro';
  String get save => isUrdu ? 'محفوظ کریں' : 'Save';
  String get cancel => isUrdu ? 'منسوخ کریں' : 'Cancel';
  String get delete => isUrdu ? 'حذف کریں' : 'Delete';
  String get edit => isUrdu ? 'تبدیل کریں' : 'Edit';
  String get done => isUrdu ? 'مکمل' : 'Done';
  String get close => isUrdu ? 'بند کریں' : 'Close';
  String get search => isUrdu ? 'تلاش کریں...' : 'Search...';
  String get loading => isUrdu ? 'براہ کرم انتظار کریں...' : 'Please wait...';
  String get error => isUrdu ? 'خرابی پیش آگئی' : 'Error occurred';
  String get success => isUrdu ? 'کامیاب' : 'Success';
  String get retry => isUrdu ? 'دوبارہ کوشش کریں' : 'Retry';
  String get refresh => isUrdu ? 'تازہ کریں' : 'Refresh';
  String get viewAll => isUrdu ? 'تمام دیکھیں' : 'View All';
  String get clearAll => isUrdu ? 'تمام صاف کریں' : 'Clear All';
  String get yes => isUrdu ? 'جی ہاں' : 'Yes';
  String get no => isUrdu ? 'نہیں' : 'No';
  String get confirm => isUrdu ? 'تصدیق کریں' : 'Confirm';
  String get back => isUrdu ? 'واپس' : 'Back';
  String get next => isUrdu ? 'آگے' : 'Next';
  String get dismiss => isUrdu ? 'نظر انداز کریں' : 'Dismiss';
  String get copied => isUrdu ? 'کاپی کر لیا گیا' : 'Copied to clipboard';

  // ── Bottom Navigation ─────────────────────────────────────────────────────
  String get navHome => isUrdu ? 'ڈیش بورڈ' : 'Dashboard';
  String get navMedicines => isUrdu ? 'دوائیاں' : 'Medicines';
  String get navScan => isUrdu ? 'اسکین' : 'Scan';
  String get navRecords => isUrdu ? 'ریکارڈز' : 'Records';
  String get navAlerts => isUrdu ? 'حفاظتی انتباہات' : 'Alerts';
  String get navChat => isUrdu ? 'اے آئی چیٹ' : 'AI Chat';
  String get navProfile => isUrdu ? 'ذاتی معلومات' : 'Profile';

  // ── Drawer Sections & Navigation ──────────────────────────────────────────
  String get sectionMedicines => isUrdu ? 'ادویات' : 'MEDICINES';
  String get myMedicines => isUrdu ? 'میری دوائیں' : 'My Medicines';
  String get myMedicinesDesc =>
      isUrdu ? 'ادویات کا شیڈول اور یاد دہانیاں' : 'Medication schedule & reminders';
  String get myPrescriptions => isUrdu ? 'میرے نسخے' : 'My Prescriptions';
  String get myPrescriptionsDesc => isUrdu
      ? 'ڈیجیٹل نسخے اپ لوڈ اور جائزہ لیں'
      : 'Upload and review digital prescriptions';
  String get medBot => isUrdu ? 'میڈ بوٹ' : 'MedBot';
  String get medBotDesc =>
      isUrdu ? 'کلینیکل اے آئی اسسٹنٹ' : 'Clinical AI medicine assistant';
  String get similarMedicines => isUrdu ? 'ملتی جلتی دوائیں' : 'Similar Medicines';
  String get similarMedicinesDesc =>
      isUrdu ? 'ہم سالٹ متبادل دوائیں' : 'Same-salt generic alternatives';
  String get interactionChecker =>
      isUrdu ? 'ادویات کے باہمی اثرات کی جانچ' : 'Interaction Checker';
  String get interactionCheckerDesc => isUrdu
      ? 'ادویات کے مضر اثرات اور ڈپلیکیٹ سالٹ الرٹس'
      : 'Drug–drug safety & duplicate salt alerts';
  String get checkPrice => isUrdu ? 'دوا کی قیمت معلوم کریں' : 'Check Price';
  String get checkPriceDesc => isUrdu
      ? 'ڈریپ کی سرکاری مقررہ قیمتیں'
      : 'Official DRAP maximum retail prices';
  String get doseHistory => isUrdu ? 'خوراک کی تاریخ' : 'Dose History';
  String get doseHistoryDesc => isUrdu
      ? 'لی گئی ادویات اور پابندی کا ریکارڈ'
      : 'Past doses & adherence records';
  String get scanHistory => isUrdu ? 'ادویات کی جانچ کا ریکارڈ' : 'Scan History';
  String get scanHistoryDesc => isUrdu
      ? 'پیکیجنگ اور اسکیننگ کی تاریخ'
      : 'Packaging audit logs & past scans';

  String get sectionSafety => isUrdu ? 'حفاظت و سلامتی' : 'SAFETY';
  String get safetyAlerts =>
      isUrdu ? 'حفاظتی انتباہات اور نوٹس' : 'Safety Alerts & Recalls';
  String get safetyAlertsDesc => isUrdu
      ? 'منسوخی نوٹس اور طبی اعلانات'
      : 'Recalls and public health advisories';
  String get findPharmacy => isUrdu ? 'قریبی دواخانہ تلاش کریں' : 'Find Pharmacy';
  String get findPharmacyDesc => isUrdu
      ? 'لائسنس یافتہ فارمیسیاں تلاش کریں'
      : 'Locate nearby licensed pharmacies';
  String get reportReaction =>
      isUrdu ? 'دوا کا مضر ردعمل' : 'Report Reaction';
  String get reportReactionDesc => isUrdu
      ? 'فارما کو ویجیلنس ایڈورس ری ایکشن رپورٹ'
      : 'Adverse drug reaction (ADR) pharmacovigilance';

  String get sectionHealthEmergency =>
      isUrdu ? 'صحت اور ایمرجنسی' : 'HEALTH & EMERGENCY';
  String get emergencyProfile => isUrdu ? 'ہنگامی طبی پروفائل' : 'Emergency Profile';
  String get emergencyProfileDesc => isUrdu
      ? 'بیماریاں، بلڈ گروپ اور ہنگامی رابطے'
      : 'Conditions, blood group & contacts';
  String get emergencyQrCode =>
      isUrdu ? 'ایمرجنسی کیو آر کوڈ' : 'Emergency QR Code';
  String get emergencyQrCodeDesc => isUrdu
      ? 'لاک اسکرین پیرا میڈک اسکین کارڈ'
      : 'Lockscreen paramedic scan card';
  String get sos => isUrdu ? 'فوری مدد (SOS)' : 'SOS';
  String get sosDesc => isUrdu
      ? 'ایمرجنسی ہیلپ لائن اور فوری رابطہ'
      : 'Emergency helpline & quick response';
  String get sosEmergencyHelpline =>
      isUrdu ? 'ہنگامی طبی رابطہ' : 'Emergency Medical Response';
  String get callEmergency1122 =>
      isUrdu ? 'ریسکیو 1122 پر کال کریں' : 'Call Rescue 1122';
  String get callRescue => isUrdu ? 'کال کریں' : 'Call Now';

  String get sectionAccount => isUrdu ? 'اکاؤنٹ اور ترتیبات' : 'ACCOUNT';
  String get accountProfile => isUrdu ? 'پروفائل' : 'Profile';
  String get accountProfileDesc =>
      isUrdu ? 'ذاتی معلومات دیکھیں اور تبدیل کریں' : 'View and edit personal info';
  String get settings => isUrdu ? 'ترتیبات' : 'Settings';
  String get settingsDesc => isUrdu
      ? 'ظاہری شکل، زبان اور الارم'
      : 'Appearance, language & alarms';
  String get serverConnection => isUrdu ? 'سرور کنکشن' : 'Server Connection';
  String get serverConnectionDesc => isUrdu
      ? 'لوکل ایمولیٹر اور سرور ایڈریس'
      : 'Local emulator & server endpoints';

  // ── Home Dashboard ────────────────────────────────────────────────────────
  String get goodMorning => isUrdu ? 'صبح بخیر' : 'Good Morning';
  String get goodAfternoon => isUrdu ? 'دوپہر بخیر' : 'Good Afternoon';
  String get goodEvening => isUrdu ? 'شام بخیر' : 'Good Evening';
  String get safetyActive => isUrdu ? 'حفاظتی نظام فعال ہے' : 'Safety Active';
  String get scanMedicine => isUrdu ? 'دوا اسکین کریں' : 'Scan Medicine';
  String get scanMedicineHeroSubtitle => isUrdu
      ? 'دوا، بیچ اور میعاد کی جانچ کریں'
      : 'Check medicine, batch & expiry';
  String get nextDose => isUrdu ? 'اگلی خوراک' : 'NEXT DOSE';
  String get takeDose => isUrdu ? 'خوراک لیں' : 'Take Dose';
  String get noActiveDoses =>
      isUrdu ? 'کوئی فعال خوراک نہیں ہے' : 'No Active Doses';
  String get toolsAndServices =>
      isUrdu ? 'طبی خدمات اور اوزار' : 'Tools & Services';
  String doseConfirmedFor(String name) => isUrdu
      ? '$name کی خوراک کی تصدیق ہو گئی!'
      : 'Dose confirmed for $name!';

  // ── Theme & Appearance ────────────────────────────────────────────────────
  String get appearance => isUrdu ? 'ظاہری شکل و صورت' : 'Appearance';
  String get themeMode => isUrdu ? 'تھیم موڈ' : 'Theme Mode';
  String get lightTheme => isUrdu ? 'روشن موڈ (Light)' : 'Bright Light Mode';
  String get darkTheme => isUrdu ? 'ڈارک موڈ (Dark)' : 'Deep Dark Mode';
  String get selectTheme => isUrdu ? 'تھیم کا انتخاب کریں' : 'Select Theme';
  String get light => isUrdu ? 'روشن' : 'Light';
  String get dark => isUrdu ? 'ڈارک' : 'Dark';

  // ── Language ──────────────────────────────────────────────────────────────
  String get languageSettings =>
      isUrdu ? 'زبان کی ترتیبات' : 'Language Settings';
  String get selectLanguage => isUrdu ? 'زبان منتخب کریں' : 'Select Language';
  String get english => 'English';
  String get urdu => 'اردو (Urdu)';
  String get englishActive => 'English Active';
  String get urduActive => 'اردو فعال ہے';

  // ── Alarms & Reminders ────────────────────────────────────────────────────
  String get alarmsAndReminders =>
      isUrdu ? 'دوا کے الارم اور یاد دہانی' : 'Medicine Alarms & Reminders';
  String get alarmsSubtitle => isUrdu
      ? 'آواز کے ساتھ الرٹ اور شیڈول اطلاعات'
      : 'Audio alerts & scheduled push notifications';
  String get testAlarm => isUrdu ? 'ٹیسٹ الارم بجائیں' : 'Test Alarm Now';
  String get alarmScheduled =>
      isUrdu ? 'الارم کامیابی سے شیڈول ہو گیا' : 'Alarm scheduled successfully';
  String get testAlarmTriggered =>
      isUrdu ? 'ٹیسٹ الارم الرٹ بھیج دیا گیا!' : 'Test alarm alert triggered!';
  String get reminderTimes => isUrdu ? 'یاد دہانی کے اوقات' : 'Reminder Times';
  String get addReminderTime => isUrdu ? 'نیا وقت شامل کریں' : 'Add Dose Time';
  String get takeWithWater => isUrdu ? 'پانی کے ساتھ لیں' : 'Take with water';
  String get timeForDose => isUrdu
      ? 'دوا لینے کا وقت ہو گیا ہے!'
      : 'Time to take your medication dose!';

  // ── Auth Screen ───────────────────────────────────────────────────────────
  String get welcomeBack => isUrdu ? 'خوش آمدید' : 'Welcome Back';
  String get signInSubtitle => isUrdu
      ? 'اپنے اکاؤنٹ میں سائن ان کریں'
      : 'Sign in to access your medication profile';
  String get createAccountSubtitle =>
      isUrdu ? 'نئے اکاؤنٹ کی رجسٹریشن' : 'Register your medical account';
  String get email => isUrdu ? 'ای میل ایڈریس' : 'Email Address';
  String get password => isUrdu ? 'پاس ورڈ' : 'Password';
  String get fullName => isUrdu ? 'مکمل نام' : 'Full Name';
  String get signIn => isUrdu ? 'سائن ان کریں' : 'Sign In';
  String get signUp => isUrdu ? 'رجسٹر کریں' : 'Sign Up';
  String get dontHaveAccount =>
      isUrdu ? 'کیا اکاؤنٹ نہیں ہے؟' : "Don't have an account?";
  String get alreadyHaveAccount =>
      isUrdu ? 'پہلے سے اکاؤنٹ موجود ہے؟' : 'Already have an account?';
  String get consumerPatient => isUrdu ? 'صارف / مریض' : 'Consumer / Patient';
  String get manufacturer => isUrdu ? 'دوا ساز کمپنی' : 'Manufacturer';
  String get pleaseFillFields => isUrdu
      ? 'براہ کرم تمام خانے مکمل کریں'
      : 'Please complete all required fields';

  // ── Medicines Screen & Tracker ────────────────────────────────────────────
  String get addMedicine => isUrdu ? 'نئی دوا شامل کریں' : 'Add Medication';
  String get medicineName => isUrdu ? 'دوا کا نام' : 'Medicine Name';
  String get genericName => isUrdu ? 'جنیرک سالٹ' : 'Generic / Salt';
  String get strength =>
      isUrdu ? 'طاقت (مثلاً 500 ملی گرام)' : 'Strength (e.g. 500mg)';
  String get dosage =>
      isUrdu ? 'خوراک (مثلاً 1 گولی)' : 'Dosage (e.g. 1 Tablet)';
  String get frequency => isUrdu ? 'تعدد (کتنی بار)' : 'Frequency';
  String get mealInstruction => isUrdu ? 'کھانے کی ہدایات' : 'Meal Instruction';
  String get beforeMeal => isUrdu ? 'کھانے سے پہلے' : 'Before Meal';
  String get afterMeal => isUrdu ? 'کھانے کے بعد' : 'After Meal';
  String get withMeal => isUrdu ? 'کھانے کے ساتھ' : 'With Meal';
  String get noMedicinesYet => isUrdu
      ? 'ابھی تک کوئی دوا شامل نہیں کی گئی'
      : 'No medications registered yet';
  String get registerMedicinePrompt => isUrdu
      ? 'اپنی تجویز کردہ ادویات شامل کریں تاکہ خودکار الارم اور حفاظتی جائزے فعال ہو سکیں۔'
      : 'Register your prescribed drugs to set automated dose reminders, inspect recalls, and track daily adherence.';
  String get saveMedication => isUrdu ? 'دوا محفوظ کریں' : 'Save Medication';
  String get editReminders =>
      isUrdu ? 'الارم اور اوقات تبدیل کریں' : 'Edit Reminders & Alarms';
  String deleteMedicationTitle(String name) =>
      isUrdu ? 'کیا $name کو حذف کرنا ہے؟' : 'Delete $name?';
  String get deleteMedicationConfirm => isUrdu
      ? 'کیا آپ واقعی اس دوا کو اپنی فعال فہرست سے ہٹانا چاہتے ہیں؟ تمام شیڈول شدہ الارم منسوخ ہو جائیں گے لیکن پرانی تاریخ محفوظ رہے گی۔'
      : 'Are you sure you want to remove this medication from your active list? Any scheduled dose reminders for this medicine will be automatically cancelled. Your past dose history will be preserved.';
  String medicationDeletedSuccess(String name) => isUrdu
      ? '$name کو کامیابی سے ہٹا دیا گیا'
      : '$name removed and scheduled reminders cancelled.';

  // ── Scan Screen ───────────────────────────────────────────────────────────
  String get scanBarcodeOrQr =>
      isUrdu ? 'بار کوڈ یا کیو آر اسکین کریں' : 'Scan Barcode or QR';
  String get ocrCamera =>
      isUrdu ? 'پیکیجنگ کی تصویر لیں (OCR)' : 'Capture Packaging (OCR)';
  String get verifyingMedicine =>
      isUrdu ? 'دوا کی اصلیت چیک کی جا رہی ہے...' : 'Verifying authenticity...';
  String get authenticMedicine =>
      isUrdu ? 'اصلی دوا تصدیق شدہ' : 'Authentic Medicine Verified';
  String get counterfeitWarning =>
      isUrdu ? 'انتباہ: مشکوک یا جعلی دوا!' : 'Warning: Potential Counterfeit!';
  String get verifiedAuthentic =>
      isUrdu ? 'ڈریپ تصدیق شدہ اصلی' : 'DRAP Verified Authentic';
  String get batchRecallAlert =>
      isUrdu ? 'بیچ منسوخی انتباہ!' : 'Batch Recall Advisory!';
  String get batchNumber => isUrdu ? 'بیچ نمبر' : 'Batch Number';
  String get expiryDate => isUrdu ? 'تاریخ تنسیخ' : 'Expiry Date';
  String get manufacturerName => isUrdu ? 'دوا ساز ادارہ' : 'Manufacturer';
  String get regNumber => isUrdu ? 'رجسٹریشن نمبر' : 'Registration No.';
  String get mrpPrice => isUrdu ? 'سرکاری قیمت (MRP)' : 'Max Retail Price (MRP)';
  String get scanAgain => isUrdu ? 'دوبارہ اسکین کریں' : 'Scan Another Medicine';

  // ── Same Salt Alternative Finder ──────────────────────────────────────────
  String get sameSaltFinder =>
      isUrdu ? 'ہم سالٹ متبادل تلاش کنندہ' : 'Same-Salt Alternative Finder';
  String get searchSaltOrBrand => isUrdu
      ? 'دوا یا سالٹ کا نام تلاش کریں...'
      : 'Search medicine brand or active salt...';
  String get exactSaltMatches =>
      isUrdu ? 'مماثل سالٹ اور طاقت والی ادویات' : 'Exact Salt & Strength Matches';
  String get otherFormulations =>
      isUrdu ? 'دیگر فارمولیشنز اور طاقتیں' : 'Other Formulations & Strengths';
  String get noAlternativesFound => isUrdu
      ? 'کوئی متبادل دوا نہیں ملی'
      : 'No same-salt alternatives found in the registry';
  String get priceComparison => isUrdu ? 'قیمت کا موازنہ' : 'Price Comparison';

  // ── Interaction Checker ───────────────────────────────────────────────────
  String get searchToAddMedicine => isUrdu
      ? 'دوا کا نام لکھ کر شامل کریں...'
      : 'Search medicine to add to checker...';
  String get selectedMedicines =>
      isUrdu ? 'منتخب کردہ ادویات' : 'Selected Medicines';
  String get noInteractionsFound => isUrdu
      ? 'کوئی معلوم مضر تعامل نہیں پایا گیا'
      : 'No adverse interactions detected between selected medicines';
  String get interactionDetected =>
      isUrdu ? 'ادویاتی تعامل کا خطرہ!' : 'Drug Interaction Detected!';
  String get duplicateSaltDetected =>
      isUrdu ? 'ڈپلیکیٹ سالٹ انتباہ!' : 'Duplicate Ingredient Alert!';

  // ── Prescriptions ─────────────────────────────────────────────────────────
  String get uploadPrescription =>
      isUrdu ? 'نسخہ اپ لوڈ کریں' : 'Upload Prescription';
  String get uploadPrescriptionDesc => isUrdu
      ? 'نسخے کی تصویر لیں یا گیلری سے منتخب کریں'
      : 'Take a photo or pick prescription from gallery';
  String get selectFromGallery =>
      isUrdu ? 'گیلری سے منتخب کریں' : 'Select from Gallery';
  String get takePhoto => isUrdu ? 'کیمرے سے تصویر لیں' : 'Take Photo with Camera';
  String get prescriptionAnalysis =>
      isUrdu ? 'نسخے کا کمپیوٹر ویژن تجزیہ' : 'Prescription Vision Analysis';
  String get extractedMedicines =>
      isUrdu ? 'پہچانی گئی ادویات' : 'Extracted Medications';
  String get saveToMySchedule =>
      isUrdu ? 'اپنے شیڈول میں شامل کریں' : 'Save to My Schedule';

  // ── Safety & ADR Reporting ────────────────────────────────────────────────
  String get noActiveAlerts => isUrdu
      ? 'کوئی فعال حفاظتی انتباہ نہیں ہے'
      : 'No active drug alerts or recalls';
  String get noActiveAlertsDesc => isUrdu
      ? 'فی الحال کوئی دوا ساز منسوخی، جعلی دوا کا انتباہ یا بیچ کی تنبیہ درج نہیں ہے۔'
      : 'No active pharmaceutical recalls, counterfeit warnings, or batch advisories currently reported.';
  String get officialRecallsTitle => isUrdu
      ? 'سرکاری منسوخی نوٹس اور حفاظتی انتباہات'
      : 'Official Recalls & Safety Alerts';
  String get reportCounterfeit => isUrdu
      ? 'جعلی دوا کی شکایت'
      : 'Report Counterfeit';
  String activeAlertsCount(int count) => isUrdu
      ? '$count فعال'
      : '$count Active';
  String alertLevel(String level) {
    if (!isUrdu) return level;
    switch (level.toUpperCase()) {
      case 'CRITICAL':
        return 'شدید انتباہ';
      case 'WARNING':
        return 'انتباہ';
      case 'INFO':
        return 'اطلاع';
      default:
        return level;
    }
  }
  String get enterMedicineAndReason => isUrdu
      ? 'براہ کرم دوا کا نام اور شبہ کی وجہ درج کریں۔'
      : 'Please enter medicine name and reason for suspicion.';
  String get deleteScanRecordTitle => isUrdu
      ? 'کیا اسکین ریکارڈ حذف کرنا ہے؟'
      : 'Delete Scan Record?';
  String deleteScanRecordConfirm(String medName) => isUrdu
      ? 'کیا آپ اپنی اسکین ہسٹری سے "$medName" کو ہٹانا چاہتے ہیں؟\n\nریگولیٹری اور آڈٹ ٹیلی میٹری محفوظ رہے گی۔'
      : 'Remove "$medName" from your personal scan history?\n\nRegulatory and security audit telemetry remains preserved.';
  String get recallNotice =>
      isUrdu ? 'واپسی کا نوٹس (Recall)' : 'Recall Notice';
  String get adrReportingTitle =>
      isUrdu ? 'دوا کے مضر اثرات کی رپورٹ (ADR)' : 'Report Adverse Reaction (ADR)';
  String get adverseReactionQuestion => isUrdu
      ? 'کیا دوا کے منفی یا غیر متوقع اثرات کا سامنا ہے؟'
      : 'Experiencing an Adverse Reaction?';
  String get adverseReactionSubtitle => isUrdu
      ? 'فارما کو ویجیلنس جائزے کے لیے علامات یا مضر اثرات کی فوری رپورٹ درج کریں۔'
      : 'Report unexpected symptoms or drug side effects for pharmacovigilance review.';
  String get reportReactionButton =>
      isUrdu ? 'رپورٹ درج کریں' : 'Report Reaction Now';
  String get reactionSymptom => isUrdu ? 'علامت یا ردعمل' : 'Reaction / Symptom';
  String get onsetTime => isUrdu ? 'شروع ہونے کا وقت' : 'Time of Onset';
  String get severityLevel => isUrdu ? 'شدت کی سطح' : 'Severity Level';
  String get mild => isUrdu ? 'ہلکی (Mild)' : 'Mild';
  String get moderate => isUrdu ? 'درمیانی (Moderate)' : 'Moderate';
  String get severe => isUrdu ? 'شدید (Severe)' : 'Severe';
  String get patientConsent => isUrdu
      ? 'میں تصدیق کرتا ہوں کہ فراہم کردہ طبی معلومات درست ہیں۔'
      : 'I confirm that the reported medical adverse event details are accurate.';
  String get submitReport => isUrdu ? 'رپورٹ جمع کروائیں' : 'Submit Reaction Report';
  String get reportSubmittedSuccess => isUrdu
      ? 'رپورٹ کامیابی سے جمع ہو گئی ہے'
      : 'Adverse reaction report submitted successfully.';

  // ── Records & Emergency ───────────────────────────────────────────────────
  String get medicalRecords => isUrdu ? 'طبی ریکارڈز' : 'Medical Records';
  String get emergencyMedicalQr =>
      isUrdu ? 'ایمرجنسی میڈیکل کیو آر کوڈ' : 'Emergency Medical QR Code';
  String get emergencyQrSubtitle => isUrdu
      ? 'پیرا میڈیکس کے لیے آف لائن کیو آر کارڈ'
      : 'Offline emergency access card for first responders';
  String get bloodGroup => isUrdu ? 'خون کا گروپ' : 'Blood Group';
  String get allergies => isUrdu ? 'الرجی' : 'Known Allergies';
  String get medicalConditions =>
      isUrdu ? 'بیماریاں یا طبی حالات' : 'Medical Conditions';
  String get emergencyContact =>
      isUrdu ? 'ہنگامی رابطہ نمبر' : 'Emergency Contact';

  // ── Nearby Pharmacies ─────────────────────────────────────────────────────
  String get nearbyPharmacies =>
      isUrdu ? 'قریبی فارمیسیاں' : 'Nearby Pharmacies';
  String get searchPharmacies =>
      isUrdu ? 'فارمیسی تلاش کریں...' : 'Search pharmacies...';
  String get openNow => isUrdu ? 'کھلی ہے' : 'Open Now';
  String get closed => isUrdu ? 'بند ہے' : 'Closed';
  String get directions => isUrdu ? 'راستہ دیکھیں' : 'Directions';
  String get callPharmacy => isUrdu ? 'فارمیسی کو کال کریں' : 'Call Pharmacy';
  String get noPharmaciesFound => isUrdu
      ? 'قریب کوئی لائسنس یافتہ فارمیسی نہیں ملی'
      : 'No licensed pharmacies found within search radius';

  // ── AI Chat (MedBot) ──────────────────────────────────────────────────────
  String get aiAssistant =>
      isUrdu ? 'اے آئی ادویات معاون' : 'AI Medicine Assistant';
  String get medBotTitle => isUrdu ? 'میڈ باٹ' : 'MedBot';
  String get medBotSubtitle => isUrdu
      ? 'اے آئی ادویاتی معلوماتی معاون'
      : 'AI Medicine Information Assistant';
  String get clearChatTitle => isUrdu ? 'گفتگو صاف کریں؟' : 'Clear Chat?';
  String get clearChatConfirm => isUrdu
      ? 'کیا آپ اس گفتگو کے تمام پیغامات صاف کرنا چاہتے ہیں؟'
      : 'Are you sure you want to clear this conversation history?';
  String get clearChatAction => isUrdu ? 'صاف کریں' : 'Clear';
  String get cancelAction => isUrdu ? 'منسوخ' : 'Cancel';
  String get medBotTyping => isUrdu
      ? 'میڈ باٹ جواب تیار کر رہا ہے...'
      : 'MedBot is formulating response...';
  String get suggestedQuestionsHeader =>
      isUrdu ? 'تجویز کردہ سوالات' : 'Suggested Questions';
  String get suggestedQuestion1 => isUrdu
      ? 'کیا میں پیناڈول اور بروفین ساتھ لے سکتا ہوں؟'
      : 'Can I take Panadol with Brufen?';
  String get suggestedQuestion2 => isUrdu
      ? 'اگر کوئی خوراک چھوٹ جائے تو کیا کروں؟'
      : 'What should I do if I missed a dose?';
  String get suggestedQuestion3 => isUrdu
      ? 'گلوکوفیج 500 ملی گرام کے مضر اثرات کیا ہیں؟'
      : 'Side effects of Glucophage 500mg?';
  String get copiedToClipboard => isUrdu
      ? 'جواب کلپ بورڈ پر کاپی ہو گیا'
      : 'Copied response to clipboard';
  String get askMedicationQuestion => isUrdu
      ? 'دوا، خوراک، کھانے کی احتیاط وغیرہ کے بارے میں پوچھیں...'
      : 'Ask about dosages, interactions, food...';
  String get send => isUrdu ? 'بھیجیں' : 'Send';
  String get geminiKeyTitle =>
      isUrdu ? 'جیمنائی اے آئی کی (Gemini Key)' : 'Gemini LLM Key';
  String get voicePlayback => isUrdu ? 'آواز میں سنیں' : 'Listen with Audio';
  String get copyResponse => isUrdu ? 'جواب کاپی کریں' : 'Copy Response';
  String get aiDisclaimer => isUrdu
      ? 'اے آئی کی معلومات صرف حوالہ اور آگاہی کے لیے ہیں، یہ طبی تشخیص کا متبادل نہیں ہیں۔ کسی بھی دوا کے استعمال سے قبل ڈاکٹر سے مشورہ ضروری ہے۔'
      : 'AI-generated info is for reference only and may be incorrect. It does not provide medical diagnosis or replace a doctor.';

  // ── Profile & Account Session ─────────────────────────────────────────────
  String get accountSettings =>
      isUrdu ? 'اکاؤنٹ اور ترتیبات' : 'Account & Settings';
  String get accountSession =>
      isUrdu ? 'اکاؤنٹ سیشن' : 'Account Session';
  String get accountSessionNotice => isUrdu
      ? 'سائن آؤٹ کرنے سے وقتی سیشن ٹوکن ختم ہو جاتے ہیں۔ آپ کی محفوظ شدہ ادویات اور اسکین ہسٹری کلاؤڈ میں محفوظ رہتی ہے۔'
      : 'Signing out clears active temporary session tokens. Your saved medications and scan history remain securely backed up in Cloud Firestore.';
  String get signOut => isUrdu ? 'لاگ آؤٹ' : 'Sign Out';
  String get confirmSignOut => isUrdu
      ? 'کیا آپ واقعی لاگ آؤٹ کرنا چاہتے ہیں؟'
      : 'Are you sure you want to sign out?';

  // ── Common Tooltips ───────────────────────────────────────────────────────
  String get tooltipMenu => isUrdu ? 'مینو' : 'Menu';
  String get tooltipAiChat => isUrdu ? 'طبی اے آئی چیٹ' : 'Clinical AI Chat';
  String get tooltipSos => isUrdu ? 'ہنگامی ایمرجنسی' : 'Emergency SOS';
  String get tooltipBack => isUrdu ? 'واپس' : 'Back';
  String get tooltipClearChat => isUrdu ? 'گفتگو صاف کریں' : 'Clear Chat';
  String get tooltipToggleFlash => isUrdu ? 'فلیش آن/آف' : 'Toggle Flashlight';
  String get tooltipSwitchCamera => isUrdu ? 'کیمرہ تبدیل کریں' : 'Switch Camera';
  String get tooltipPrivacyControls =>
      isUrdu ? 'پرائیویسی کنٹرولز' : 'Privacy Controls';
  String get tooltipCopyContact => isUrdu ? 'رابطہ کاپی کریں' : 'Copy Contact';
  String get tooltipRemove => isUrdu ? 'حذف کریں' : 'Remove';
  String get tooltipSearchNotice =>
      isUrdu ? 'تلاش کی معلومات' : 'Search Notice';
  String get tooltipCopyCoordinates =>
      isUrdu ? 'مقام کے کوآرڈینیٹس کاپی کریں' : 'Copy GPS Coordinates';
  String get tooltipQuickTestSample =>
      isUrdu ? 'ٹیسٹ سیمپل' : 'Test Sample';
  String get tooltipViewFullAudit =>
      isUrdu ? 'مکمل آڈٹ رپورٹ دیکھیں' : 'View Full Audit Report';

  // ── Authentication & Account ──────────────────────────────────────────────
  String get pleaseFillAllFields =>
      isUrdu ? 'براہ کرم تمام خانے پر کریں' : 'Please fill in all fields';
  String get pleaseEnterFullName =>
      isUrdu ? 'براہ کرم اپنا پورا نام درج کریں' : 'Please enter your full name';
  String get resetPassword => isUrdu ? 'پاس ورڈ ری سیٹ کریں' : 'Reset Password';
  String get resetPasswordPrompt => isUrdu
      ? 'اپنا ای میل درج کریں تاکہ ہم پاس ورڈ کی بحالی کا لنک بھیج سکیں:'
      : 'Enter your email address and we will send you a password reset link:';
  String get sendResetLink =>
      isUrdu ? 'ری سیٹ لنک بھیجیں' : 'Send Reset Link';
  String get resetEmailSent => isUrdu
      ? 'پاس ورڈ ری سیٹ کا لنک آپ کے ای میل پر بھیج دیا گیا ہے'
      : 'Password reset link sent to your email';
  String formatUserError(dynamic e) {
    if (e == null) return isUrdu ? 'ایک غیر متوقع خرابی پیش آئی' : 'An unexpected error occurred';
    final msg = e.toString().toLowerCase();
    if (msg.contains('network') || msg.contains('socket') || msg.contains('connection') || msg.contains('clientexception')) {
      return isUrdu ? 'انٹرنیٹ یا نیٹ ورک رابطہ دستیاب نہیں ہے۔' : 'Network connection issue. Please check your internet connection.';
    }
    if (msg.contains('timeout')) {
      return isUrdu ? 'درخواست کا وقت ختم ہو گیا، دوبارہ کوشش کریں۔' : 'Connection timed out. Please try again.';
    }
    if (msg.contains('unauthorized') || msg.contains('permission-denied') || msg.contains('auth')) {
      return isUrdu ? 'رسائی کی اجازت نہیں یا سیشن ختم ہو چکا ہے۔' : 'Access denied or session expired. Please sign in again.';
    }
    if (msg.contains('permission') || msg.contains('camera')) {
      return isUrdu ? 'کیمرہ یا مطلوبہ اجازت دستیاب نہیں ہے۔' : 'Camera or required permission is unavailable.';
    }
    if (msg.contains('not found') || msg.contains('404')) {
      return isUrdu ? 'مطلوبہ ریکارڈ دستیاب نہیں ہے۔' : 'The requested record was not found.';
    }
    return isUrdu ? 'کارروائی کے دوران خرابی پیش آئی، دوبارہ کوشش کریں۔' : 'An error occurred during operation. Please try again.';
  }

  String authErrorPrefix(dynamic e) =>
      isUrdu ? 'لاگ ان کی خرابی: ${formatUserError(e)}' : 'Authentication error: ${formatUserError(e)}';
  String demoAccessErrorPrefix(dynamic e) =>
      isUrdu ? 'ڈیمو اکاؤنٹ کی خرابی: ${formatUserError(e)}' : 'Demo account access error: ${formatUserError(e)}';

  // ── Emergency Profile & Medical QR ────────────────────────────────────────
  String get emergencyProfileSaved => isUrdu
      ? 'ہنگامی طبی معلومات کامیابی سے محفوظ ہو گئیں'
      : 'Emergency health profile saved successfully';
  String savedLocallyCloudPending(dynamic e) => isUrdu
      ? 'معلومات فون میں محفوظ ہو گئیں (کلاؤڈ سنک میں تعطل)'
      : 'Saved on device (Cloud sync pending)';
  String get viewMyEmergencyQr =>
      isUrdu ? 'میرا ایمرجنسی کیو آر کوڈ دیکھیں' : 'View My Emergency Medical QR';
  String get age => isUrdu ? 'عمر' : 'Age';
  String get bloodGroupPrompt =>
      isUrdu ? 'خون کا گروپ منتخب کریں' : 'Select Blood Group';
  String get addAllergyHint => isUrdu
      ? 'نئی الرجی درج کریں (مثلاً پینسلن)'
      : 'Add new allergy (e.g. Penicillin)';
  String get add => isUrdu ? 'شامل کریں' : 'Add';
  String get emergencyContactCopied => isUrdu
      ? 'ایمرجنسی رابطہ کاپی کر لیا گیا'
      : 'Emergency contact phone copied';
  String get editPrivacyControls =>
      isUrdu ? 'پرائیویسی ترتیبات تبدیل کریں' : 'Edit Privacy Controls';
  String get configureHealthProfile => isUrdu
      ? 'ہنگامی پروفائل مرتب کریں'
      : 'Configure Emergency Health Profile';
  String get scanAnotherPatientQr => isUrdu
      ? 'کسی دوسرے مریض کا کیو آر اسکین کریں'
      : 'Scan Another Medical QR';
  String get retryCamera =>
      isUrdu ? 'کیمرہ دوبارہ شروع کریں' : 'Retry Camera';

  // ── Medicines & Reminders ─────────────────────────────────────────────────
  String get pleaseEnterMedicineName =>
      isUrdu ? 'براہ کرم دوا کا نام درج کریں' : 'Please enter a medicine name';
  String removedTimePreset(String time) =>
      isUrdu ? '$time کا وقت ختم کر دیا گیا' : 'Removed reminder for $time';
  String addedTimeToReminders(String time) => isUrdu
      ? '$time کا وقت یاد دہانیوں میں شامل کر دیا گیا'
      : 'Added $time to dose reminders';
  String get okGotIt => isUrdu ? 'سمجھ گیا' : 'OK, Got it';
  String get pleaseSignInToSaveMeds => isUrdu
      ? 'ادویات محفوظ کرنے کے لیے سائن ان کریں'
      : 'Please sign in to save medication schedules';
  String get medicationRemindersSavedSuccess => isUrdu
      ? 'ادویات اور یاد دہانیاں کامیابی سے محفوظ ہو گئیں'
      : 'Medication & reminders saved successfully';
  String get doseRemindersUpdatedSuccess => isUrdu
      ? 'خوراک کی یاد دہانیاں اپ ڈیٹ ہو گئیں'
      : 'Dose reminders updated successfully';
  String failedToUpdate(dynamic e) =>
      isUrdu ? 'اپ ڈیٹ کرنے میں ناکامی: ${formatUserError(e)}' : 'Failed to update: ${formatUserError(e)}';
  String get searchMedicineToAddHint => isUrdu
      ? 'دوا تلاش کریں (مثلاً Panadol)...'
      : 'Search medicine to add (e.g. Panadol)...';
  String get discussWithMedBot =>
      isUrdu ? 'میڈ باٹ سے مشورہ کریں' : 'Discuss with MedBot';
  String get retrySearch => isUrdu ? 'دوبارہ تلاش کریں' : 'Retry Search';

  // ── Pharmacies ────────────────────────────────────────────────────────────
  String get pharmacyDiscoverySafety =>
      isUrdu ? 'فارمیسی کی تلاش اور حفاظت' : 'Pharmacy Discovery Safety';
  String get understood => isUrdu ? 'سمجھ آ گئی' : 'Understood';
  String get allowLocationAccess =>
      isUrdu ? 'مقام کی اجازت دیں' : 'Allow Location Access';
  String get enableLocationServices =>
      isUrdu ? 'لوکیشن سروسز آن کریں' : 'Enable Location Services';
  String gpsCoordinatesCopied(String coords) => isUrdu
      ? 'جی پی ایس کوآرڈینیٹس کاپی ہو گئے: $coords'
      : 'GPS coordinates copied: $coords';
  String get pharmacySearchNotice =>
      isUrdu ? 'فارمیسی تلاش کی معلومات' : 'Pharmacy Search Notice';

  // ── Prescriptions ─────────────────────────────────────────────────────────
  String get medicineNameRequired =>
      isUrdu ? 'دوا کا نام درج کرنا ضروری ہے' : 'Medicine name is required';
  String get medicineNameHint =>
      isUrdu ? 'دوا کا نام درج کریں...' : 'Enter medicine name...';
  String get brandIfLegible =>
      isUrdu ? 'برانڈ (اگر نسخے پر واضح ہو)' : 'Brand Name (if legible)';
  String get brandHint =>
      isUrdu ? 'مثلاً Panadol CF, Augmentin...' : 'e.g. Panadol CF, Augmentin...';
  String get strengthLabel =>
      isUrdu ? 'طاقت / خوراک کی مقدار' : 'Strength / Dosage';
  String get strengthHint =>
      isUrdu ? 'مثلاً 500mg, 10ml...' : 'e.g. 500mg, 10ml...';
  String get dosageInstructions =>
      isUrdu ? 'استعمال کا طریقہ اور اوقات' : 'Dosage & Administration';
  String get dosageInstructionsHint => isUrdu
      ? 'مثلاً دن میں 2 بار کھانے کے بعد...'
      : 'e.g. 1 tablet twice daily after meals...';
  String get durationLabel =>
      isUrdu ? 'علاج کی مدت' : 'Duration of Course';
  String get durationHint =>
      isUrdu ? 'مثلاً 5 دن، 2 ہفتے...' : 'e.g. 5 days, 2 weeks...';
  String get refillsLabel =>
      isUrdu ? 'دوبارہ دوا لینے کی گنجائش' : 'Prescription Refills';
  String get refillsHint =>
      isUrdu ? 'مثلاً 0 یا 1 بار...' : 'e.g. 0 or 1...';
  String get doctorNotesLabel =>
      isUrdu ? 'ڈاکٹر کے اضافی نوٹس' : 'Doctor Notes / Clinical Advice';
  String get doctorNotesHint => isUrdu
      ? 'اضافی ہدایات یا احتیاط...'
      : 'Special clinical instructions...';
  String get importPrescription =>
      isUrdu ? 'نسخہ شامل کریں' : 'Import Prescription';
  String get signInToAccount =>
      isUrdu ? 'اکاؤنٹ میں سائن ان کریں' : 'Sign in to Account';
  String get retryAiExtraction =>
      isUrdu ? 'اے آئی سے دوبارہ پڑھوائیں' : 'Retry AI Extraction';
  String get useOnDeviceOcr =>
      isUrdu ? 'آن ڈیوائس او سی آر استعمال کریں' : 'Use On-Device OCR';
  String get enterManually =>
      isUrdu ? 'خود درج کریں' : 'Enter Manually';
  String get camera => isUrdu ? 'کیمرہ' : 'Camera';
  String get gallery => isUrdu ? 'گیلری' : 'Gallery';
  String get consentAndExtract =>
      isUrdu ? 'رضامندی اور اسکین شروع کریں' : 'Consent & Start Extraction';
  String get confirmItem => isUrdu ? 'دوا کی تصدیق کریں' : 'Confirm Item';
  String get medicineNameCannotBeEmpty =>
      isUrdu ? 'دوا کا نام درج کرنا ضروری ہے' : 'Medicine name cannot be empty.';
  String get skipReminders => isUrdu ? 'یاد دہانیاں مقرر نہ کریں' : 'Skip Reminders';
  String get addAnotherDailyTimeSlot =>
      isUrdu ? 'دوا لینے کا ایک اور وقت شامل کریں' : 'Add Another Daily Time Slot';
  String get iConsentAndExtract =>
      isUrdu ? 'میں رضامند ہوں، معلومات اخذ کریں' : 'I Consent & Extract';
  String get uploadPdfDocument =>
      isUrdu ? 'پی ڈی ایف دستاویز اپ لوڈ کریں' : 'Upload PDF Document';
  String get cancelAndRemoveFile =>
      isUrdu ? 'منسوخ کریں اور فائل ہٹائیں' : 'Cancel & Remove File';
  String get cancelChooseAnother =>
      isUrdu ? 'منسوخ کریں / دوسری فائل منتخب کریں' : 'Cancel / Choose Another';
  String get prescriptionAlreadySaved => isUrdu
      ? 'یہ نسخہ پہلے سے آپ کی ہسٹری میں محفوظ ہے'
      : 'This prescription is already saved to your history.';
  String get addMedicationManually =>
      isUrdu ? 'دوا خود درج کریں' : 'Add Medication Manually';
  String get viewHistory => isUrdu ? 'ہسٹری دیکھیں' : 'View History';
  String get deletePrescriptionTitle =>
      isUrdu ? 'کیا نسخہ حذف کرنا ہے؟' : 'Delete Prescription?';
  String get deletePrescriptionTooltip =>
      isUrdu ? 'نسخہ حذف کریں' : 'Delete Prescription';
  String get viewPrescriptionDetails =>
      isUrdu ? 'نسخے کی تفصیلات دیکھیں' : 'View Prescription Details';
  String get prescriptionDeletedSuccess =>
      isUrdu ? 'نسخہ کامیابی سے حذف ہو گیا' : 'Prescription deleted successfully.';
  String get couldNotDeletePrescription =>
      isUrdu ? 'نسخہ حذف کرنے میں ناکامی پیش آئی' : 'Could not delete prescription:';
  String get openLink => isUrdu ? 'لنک کھولیں' : 'Open Link';
  String get medicineNameMissingWarning => isUrdu
      ? 'دوا کا نام غائب ہے۔ براہ کرم تصدیق سے پہلے دوا کا نام درج کریں۔'
      : 'Medicine name is missing. Please edit and enter the medicine name before confirming.';
  String get reviewAndEditMedicine =>
      isUrdu ? 'دوا کا جائزہ اور تدوین' : 'Review & Edit Medicine';
  String get pleaseAddAndConfirmOne => isUrdu
      ? 'براہ کرم محفوظ کرنے سے پہلے کم از کم ایک دوا شامل اور تصدیق کریں۔'
      : 'Please add and confirm at least one medicine before saving.';
  String get confirmedPrescriptionSavedOptionalReminders => isUrdu
      ? 'تصدیق شدہ نسخہ آپ کی ہسٹری میں محفوظ ہو گیا۔ آپ ذیل میں اختیاری طور پر یاد دہانیاں مقرر کر سکتے ہیں۔'
      : 'Confirmed prescription saved to your history. You can optionally set reminders below.';
  String get pleaseReviewAndConfirmAllItems => isUrdu
      ? 'براہ کرم پہلے نسخے کی تمام اشیاء کا جائزہ لے کر تصدیق کریں۔'
      : 'Please review and confirm all prescription items first.';
  String get reviewAndConfirmPrescription =>
      isUrdu ? 'نسخے کا جائزہ اور تصدیق' : 'Review & Confirm Prescription';
  String get prescriptionSafetyNotice => isUrdu
      ? 'حفاظتی انتباہ: اے آئی کا اخذ کردہ متن طبی طور پر حتمی تصدیق شدہ نہیں ہے۔ تصدیق سے پہلے ہر خانے کا اپنے اصل نسخے سے موازنہ کریں۔'
      : 'Safety Notice: AI-extracted text is NOT medically verified. Compare every field with your original prescription below before confirming.';
  String get saveOriginalFilePrivateHistory => isUrdu
      ? 'اصل نسخے کی فائل میری ذاتی ہسٹری میں محفوظ کریں'
      : 'Save original prescription file in my private history';
  String get uncheckSaveConfirmedTextOnly => isUrdu
      ? 'اگر آپ صرف تصدیق شدہ دوا کا تحریری ریکارڈ محفوظ کرنا چاہتے ہیں تو اسے غیر منتخب کریں۔'
      : 'Uncheck if you only want to save the confirmed medicine text record.';
  String get setRemindersOptional =>
      isUrdu ? 'یاد دہانیاں مقرر کریں (اختیاری)' : 'Set Reminders (Optional)';
  String get extractedVisibleText =>
      isUrdu ? 'اخذ کردہ نظر آنے والا متن:' : 'Extracted Visible Text:';
  String get editFields => isUrdu ? 'خانے تبدیل کریں' : 'Edit Fields';
  String get removeItem => isUrdu ? 'حذف کریں' : 'Remove';
  String get noStructuredMedicinesFound =>
      isUrdu ? 'کوئی منظم ادویات نہیں ملیں' : 'No Structured Medicines Found';
  String get compareWithOriginalAddManual => isUrdu
      ? 'اوپر اپنے اصل نسخے سے موازنہ کریں اور ادویات خود درج کرنے کے لیے نیچے ٹیپ کریں۔'
      : 'Compare with your original prescription above and tap below to add medicines manually.';
  String get confirmMedicationRemindersOptional => isUrdu
      ? 'دوا کی یاد دہانیوں کی تصدیق کریں (اختیاری)'
      : 'Confirm Medication Reminders (Optional)';
  String get selectExactClockTimesNotice => isUrdu
      ? 'ہر خوراک کے لیے نیچے دیے گئے گھڑی کے درست اوقات منتخب کریں۔ میڈ اسکین پرو "دن میں دو بار" جیسے جملوں سے خودکار گھڑی کا وقت فرض نہیں کرتا، اور ضرورت کے وقت (PRN) والی ادویات کے خودکار الارم نہیں بناتا۔'
      : 'Select exact clock times for each dose below. MedScan Pro never guesses clock times from phrases like "twice daily", and does not auto-schedule "as needed" (PRN) medicines.';
  String get selectExactClockTimesLabel =>
      isUrdu ? 'گھڑی کا درست وقت منتخب کریں:' : 'Select exact clock time(s):';
  String get externalAiConsentTitle =>
      isUrdu ? 'بیرونی اے آئی پروسیسنگ کی رضامندی' : 'External AI Processing Consent';
  String get externalAiConsentSubtitle => isUrdu
      ? 'آگے بڑھنے سے پہلے، براہ کرم جائزہ لیں کہ آپ کے نسخے کو کیسے پروسیس کیا جاتا ہے:'
      : 'Before proceeding, please review how your prescription is processed:';
  String get externalAiConsentBody => isUrdu
      ? '• آپ کے نسخے کو بغیر محفوظ کیے صرف نظر آنے والے متن اور ادویات کی تفصیلات اخذ کرنے کے لیے عارضی طور پر پروسیس کیا جاتا ہے۔\n'
      : '• Your prescription is processed ephemerally with zero image retention solely to extract visible text and medication details.\n';
  String get importPrescriptionSubtitle => isUrdu
      ? 'اپنے نسخے کی واضح تصویر یا پی ڈی ایف شامل کریں۔ آپ کی ہسٹری میں محفوظ ہونے سے پہلے آپ اخذ کردہ ہر خانے کا جائزہ لے کر تصدیق کریں گے۔'
      : 'Import a clear photo or PDF of your prescription. You will review and confirm every extracted field before anything is saved to your history.';
  String get selectPrescriptionSource =>
      isUrdu ? 'نسخے کا ذریعہ منتخب کریں' : 'Select Prescription Source';
  String get selectPrescriptionSourceDesc => isUrdu
      ? 'کیمرے سے تصویر لیں، گیلری سے منتخب کریں، یا پی ڈی ایف نسخہ دستاویز اپ لوڈ کریں۔'
      : 'Capture a photo with your camera, choose an image from your gallery, or upload a single/multi-page PDF prescription.';
  String get extractPrescriptionWithAi =>
      isUrdu ? 'اے آئی کے ذریعے نسخہ پڑھیں' : 'Extract Prescription with AI';
  String get savedPrescriptions =>
      isUrdu ? 'محفوظ شدہ نسخے' : 'Saved Prescriptions';
  String get noSavedPrescriptionsYet =>
      isUrdu ? 'ابھی تک کوئی نسخہ محفوظ نہیں ہے' : 'No saved prescriptions yet';
  String get noSavedPrescriptionsDesc => isUrdu
      ? 'اوپر سے کوئی نسخہ کیمرے سے لیں یا اپ لوڈ کریں۔ تصدیق شدہ ریکارڈ یہاں محفوظ طریقے سے ظاہر ہوں گے۔'
      : 'Capture or upload a prescription above. Confirmed records will appear here securely.';
  String get prescriptionDetails =>
      isUrdu ? 'نسخے کی تفصیلات' : 'Prescription Details';
  String get noConfirmedMedicationsListed => isUrdu
      ? 'کوئی تصدیق شدہ ادویات درج نہیں ہیں۔'
      : 'No confirmed medications listed.';
  String get originalAttachment =>
      isUrdu ? 'اصل منسلک فائل:' : 'Original Attachment:';
  String get viewOriginalPrescription =>
      isUrdu ? 'اصل نسخہ دیکھیں' : 'View Original Prescription';
  String get deletePrescriptionConfirmPrompt => isUrdu
      ? 'کیا آپ واقعی اس نسخے کو حذف کرنا چاہتے ہیں؟ یہ عمل محفوظ شدہ ریکارڈ کو مستقل طور پر ہٹا دے گا۔ فعال ادویات کے الارم برقرار رہیں گے۔'
      : 'Are you sure you want to delete this prescription? This action permanently removes the stored record. Active medication alarms will remain preserved.';
  String get originalFileCouldNotBeDisplayed => isUrdu
      ? 'اصل فائل ظاہر نہیں کی جا سکی۔'
      : 'Original file could not be displayed.';
  String get medicineNameAsterisk =>
      isUrdu ? 'دوا کا نام *' : 'Medicine Name *';
  String get paracetamolAmoxicillinHint => isUrdu
      ? 'مثلاً Paracetamol / Amoxicillin'
      : 'e.g. Paracetamol / Amoxicillin';
  String get panadolHint => isUrdu ? 'مثلاً Panadol' : 'e.g. Panadol';
  String get strength500mgHint => isUrdu ? 'مثلاً 500mg' : 'e.g. 500mg';
  String get dosageInstructionsLabel =>
      isUrdu ? 'خوراک کی ہدایات' : 'Dosage Instructions';
  String get dosageTabletHint =>
      isUrdu ? 'مثلاً 1 گولی / 5 ملی لیٹر' : 'e.g. 1 tablet / 5ml';
  String get routeFormLabel => isUrdu ? 'دوا کی شکل / ذریعہ' : 'Route / Form';
  String get oralTabletHint =>
      isUrdu ? 'مثلاً کھانے کی گولی (Oral Tablet)' : 'e.g. Oral Tablet';
  String get frequencyLabel => isUrdu ? 'تعدد / کتنی بار' : 'Frequency';
  String get twiceDailyHint =>
      isUrdu ? 'مثلاً دن میں دو بار / ضرورت کے وقت' : 'e.g. Twice daily / PRN';
  String get mealTimingLabel => isUrdu ? 'کھانے کے اوقات' : 'Meal Timing';
  String get afterMealHint => isUrdu ? 'مثلاً کھانے کے بعد' : 'e.g. After meal';
  String get duration5DaysHint => isUrdu ? 'مثلاً 5 دن' : 'e.g. 5 days';
  String get quantityLabel => isUrdu ? 'مقدار / تعداد' : 'Quantity';
  String get quantity10TabletsHint =>
      isUrdu ? 'مثلاً 10 گولیاں' : 'e.g. 10 tablets';
  String get prescriptionDateLabel =>
      isUrdu ? 'نسخے کی تاریخ' : 'Prescription Date';
  String get prescriptionDateHint =>
      isUrdu ? 'مثلاً 2026-10-22' : 'e.g. 2026-10-22';
  String get specialInstructionsLabel =>
      isUrdu ? 'خصوصی ہدایات' : 'Special Instructions';
  String get specialInstructionsHint => isUrdu
      ? 'کوئی احتیاط، پرہیز یا اضافی نوٹس...'
      : 'Any warnings, tapering notes, etc.';

  // ── Records ───────────────────────────────────────────────────────────────
  String get openPdfSystemViewer =>
      isUrdu ? 'پی ڈی ایف سسٹم ویور میں کھولیں' : 'Open PDF in System Viewer';
  String get unableLoadPrescriptionCloud => isUrdu
      ? 'کلاؤڈ سے نسخہ لوڈ کرنے میں ناکامی'
      : 'Unable to load prescription from cloud';
  String get originalFileNotFoundLocal => isUrdu
      ? 'اصل فائل ڈیوائس پر نہیں ملی'
      : 'Original file not found on local device';
  String get reportMedicine => isUrdu ? 'دوا کی رپورٹ کریں' : 'Report Medicine';

  // ── Safety & ADR Reporting ────────────────────────────────────────────────
  String get signInToSubmitReport => isUrdu
      ? 'رپورٹ جمع کروانے کے لیے سائن ان کریں'
      : 'Please sign in to submit a safety report';
  String get signInToSubmitReactionReport => isUrdu
      ? 'مضر اثر کی رپورٹ کے لیے سائن ان کریں'
      : 'Please sign in to report an adverse reaction';
  String get cancelAndCallHelp =>
      isUrdu ? 'منسوخ کریں اور مدد حاصل کریں' : 'Cancel & Call Help';
  String get saveReport => isUrdu ? 'رپورٹ محفوظ کریں' : 'Save Report';
  String get recentReportExists => isUrdu
      ? 'اس دوا کی حالیہ رپورٹ پہلے سے موجود ہے'
      : 'A recent report for this medicine already exists';
  String get submitAnyway => isUrdu ? 'پھر بھی جمع کروائیں' : 'Submit Anyway';
  String failedToSubmitReport(dynamic e) =>
      isUrdu ? 'رپورٹ جمع نہیں ہو سکی: ${formatUserError(e)}' : 'Failed to submit report: ${formatUserError(e)}';
  String get suspiciousMedReportSubmitted => isUrdu
      ? 'مشتبہ دوا کی رپورٹ کامیابی سے جمع ہو گئی ہے'
      : 'Suspicious medicine report submitted successfully';
  String submissionError(dynamic e) =>
      isUrdu ? 'جمع کروانے میں خرابی: ${formatUserError(e)}' : 'Submission error: ${formatUserError(e)}';
  String get batchNumberHint =>
      isUrdu ? 'بیچ نمبر درج کریں (مثلاً B-2024)' : 'Enter batch number (e.g. B-2024)';
  String get reasonSuspicion =>
      isUrdu ? 'شبہ کی وجہ' : 'Reason for Suspicion';
  String get reasonSuspicionHint => isUrdu
      ? 'رنگ، پرنٹنگ، پیکیجنگ یا اثر میں خرابی بیان کریں...'
      : 'Describe unusual packaging, smell, print defects...';
  String get clearAllScanHistoryPrompt => isUrdu
      ? 'کیا آپ تمام اسکین ریکارڈ صاف کرنا چاہتے ہیں؟'
      : 'Are you sure you want to clear all scan history records?';
  String get clearAllHistoryAction =>
      isUrdu ? 'تمام صاف کریں' : 'Clear All History';
  String get viewDetails => isUrdu ? 'تفصیلات دیکھیں' : 'View Details';

  // ── Scan & Packaging Verification ─────────────────────────────────────────
  String get medicineNameLabel => isUrdu ? 'دوا کا نام' : 'Medicine Name';
  String failedAccessCamera(dynamic e) =>
      isUrdu ? 'کیمرہ تک رسائی میں خرابی: ${formatUserError(e)}' : 'Failed to access camera: ${formatUserError(e)}';
  String get chooseExistingPackagingImage => isUrdu
      ? 'موجودہ پیکیجنگ کی تصویر منتخب کریں'
      : 'Choose existing packaging photo';
  String get captureFrontPhotoFirst => isUrdu
      ? 'پہلے سامنے کی تصویر لیں'
      : 'Please capture front packaging photo first';
  String get captureBackPhotoFirst => isUrdu
      ? 'پہلے پچھلی تصویر لیں'
      : 'Please capture back packaging photo first';
  String get frontPhotoRequiredOcr => isUrdu
      ? 'متن پڑھنے کے لیے سامنے کی تصویر ضروری ہے'
      : 'Front packaging photo is required for OCR analysis';
  String get capturePackagingTitle =>
      isUrdu ? 'پیکیجنگ کی تصویر بنائیں' : 'Capture Medicine Packaging';
  String get confirmValue => isUrdu ? 'قیمت کی تصدیق کریں' : 'Confirm Value';
  String get scanBarcodeTitle => isUrdu ? 'بارکوڈ اسکین کریں' : 'Scan Barcode';
  String get verificationFailed =>
      isUrdu ? 'تصدیق میں ناکامی' : 'Verification Failed';
  String get enterPriceChargedPharmacy => isUrdu
      ? 'فارمیسی سے خریدی گئی قیمت درج کریں'
      : 'Enter the retail price charged by the pharmacy';
  String get enterBrandOrProductName =>
      isUrdu ? 'برانڈ یا دوا کا نام درج کریں' : 'Enter brand or product name';
  String get pickFromGallery =>
      isUrdu ? 'گیلری سے تصویر منتخب کریں' : 'Pick photo from Gallery';

  // ── Audio Feedback & System Connection ────────────────────────────────────
  String get voicePlaybackSimulated => isUrdu
      ? 'صوتی فیڈ بیک (آواز چلائی جا رہی ہے)'
      : 'Voice playback simulated';
  String get voicePlaybackUnavailable => isUrdu
      ? 'صوتی فیڈ بیک فی الوقت دستیاب نہیں ہے'
      : 'Voice playback is currently unavailable';
  String get emergencySosTitle =>
      isUrdu ? 'ہنگامی ایمرجنسی سروس' : 'Emergency SOS';
  String get privacyAndDataSafety =>
      isUrdu ? 'پرائیویسی اور ڈیٹا کا تحفظ' : 'Privacy & Data Safety';
  String get iUnderstand => isUrdu ? 'میں سمجھ گیا' : 'I Understand';
  String serverHostSavedRestart(String host) => isUrdu
      ? 'سرور ایڈریس محفوظ ہو گیا ($host)، ایپ دوبارہ شروع کریں'
      : 'Server host saved ($host). Restart app to apply.';
  String get laptopHostLabel =>
      isUrdu ? 'سرور / لیپ ٹاپ آئی پی ایڈریس' : 'Server / Laptop IP Address';
  String get laptopHostHint =>
      isUrdu ? 'مثلاً 192.168.1.100' : 'e.g. 192.168.1.100';
  String get testPing => isUrdu ? 'کنکشن چیک کریں' : 'Test Connection';
  String get saveAndApply =>
      isUrdu ? 'محفوظ اور لاگو کریں' : 'Save & Apply';
}
