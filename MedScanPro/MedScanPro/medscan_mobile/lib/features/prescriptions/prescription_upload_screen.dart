import '../../providers/app_settings_providers.dart';
import '../../providers/medication_providers.dart';
import '../../providers/auth_providers.dart';
import '../../models/prescription_model.dart';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';

import '../../providers/scan_providers.dart';
import '../../services/prescription_ai_service.dart';
import '../../services/prescription_parser.dart';

/// Prescription Input & Secure Gemini Extraction Screen.
/// Supports:
/// 1. Camera capture, gallery image selection, and multi-page PDF document upload.
/// 2. File validation (empty, corrupt, or unsupported files handled gracefully).
/// 3. Pre-extraction preview (including multi-page PDF page preview), cancel, and retry.
/// 4. Explicit user privacy & external AI consent dialog before sending data to Gemini.
/// 5. Honest setup/network error reporting without faking extraction results.
class PrescriptionUploadScreen extends ConsumerStatefulWidget {
  final Future<SelectedPrescriptionFile?> Function(ImageSource source)?
  customImagePicker;
  final Future<SelectedPrescriptionFile?> Function()? customPdfPicker;

  const PrescriptionUploadScreen({
    super.key,
    this.customImagePicker,
    this.customPdfPicker,
  });

  @override
  ConsumerState<PrescriptionUploadScreen> createState() =>
      _PrescriptionUploadScreenState();
}

class _PrescriptionUploadScreenState
    extends ConsumerState<PrescriptionUploadScreen> {
  SelectedPrescriptionFile? _selectedFile;
  bool _isValidatingFile = false;
  bool _isExtracting = false;
  String? _errorMessage;
  bool _isSetupError = false;
  int _currentPreviewPage = 0;

  Future<void> _pickImage(ImageSource source) async {
    setState(() {
      _errorMessage = null;
      _isSetupError = false;
      _isValidatingFile = true;
    });

    try {
      SelectedPrescriptionFile? prepared;
      if (widget.customImagePicker != null) {
        prepared = await widget.customImagePicker!(source);
      } else {
        final picker = ImagePicker();
        final picked = await picker.pickImage(
          source: source,
          maxWidth: 1600,
          maxHeight: 1600,
          imageQuality: 85,
        );
        if (picked != null) {
          final aiService = ref.read(prescriptionAiServiceProvider);
          prepared = await aiService.validateAndPrepareFile(
            File(picked.path),
            explicitFileName: picked.name,
          );
        }
      }

      if (!mounted) return;
      setState(() {
        _isValidatingFile = false;
        if (prepared != null) {
          _selectedFile = prepared;
          _currentPreviewPage = 0;
        }
      });
    } on PrescriptionFileException catch (e) {
      if (!mounted) return;
      setState(() {
        _isValidatingFile = false;
        _errorMessage = e.message;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _isValidatingFile = false;
        _errorMessage = 'Could not load image file. Please try another file.';
      });
    }
  }

  Future<void> _pickPdf() async {
    setState(() {
      _errorMessage = null;
      _isSetupError = false;
      _isValidatingFile = true;
    });

    try {
      final aiService = ref.read(prescriptionAiServiceProvider);
      final prepared = widget.customPdfPicker != null
          ? await widget.customPdfPicker!()
          : await aiService.pickPdfDocument();

      if (!mounted) return;
      setState(() {
        _isValidatingFile = false;
        if (prepared != null) {
          _selectedFile = prepared;
          _currentPreviewPage = 0;
        }
      });
    } on PrescriptionFileException catch (e) {
      if (!mounted) return;
      setState(() {
        _isValidatingFile = false;
        _errorMessage = e.message;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _isValidatingFile = false;
        _errorMessage =
            'Unable to open the selected PDF file. Please verify the file is not corrupted.';
      });
    }
  }

  void _cancelSelection() {
    setState(() {
      _selectedFile = null;
      _errorMessage = null;
      _isSetupError = false;
      _currentPreviewPage = 0;
    });
  }

  Future<bool> _showExternalAiConsentDialog() async {
    final strings = ref.read(appStringsProvider);
    final consented = await showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
        title: Row(
          children: [
            const Icon(Icons.privacy_tip_outlined, color: Color(0xFF087F8C)),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                strings.externalAiConsentTitle,
                style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
              ),
            ),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              strings.externalAiConsentSubtitle,
              style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
            ),
            const SizedBox(height: 10),
            Text(
              strings.isUrdu
                  ? '• آپ کے نسخے کو بغیر محفوظ کیے صرف نظر آنے والے متن اور ادویات کی تفصیلات اخذ کرنے کے لیے عارضی طور پر پروسیس کیا جاتا ہے۔\n'
                    '• اے آئی صرف متن اخذ کرنے کے لیے ہے — یہ طبی تشخیص یا علاج کا مشورہ فراہم نہیں کرتا۔\n'
                    '• نامکمل یا غیر واضح خانے دستی جائزے کے لیے نمایاں کیے جائیں گے۔ آپ کی تصدیق تک کچھ بھی محفوظ نہیں ہوتا۔\n'
                    '• آپ کسی بھی وقت انکار کر کے آن ڈیوائس او سی آر یا دستی اندراج کا انتخاب کر سکتے ہیں۔'
                  : '• Your prescription is processed ephemerally with zero image retention solely to extract visible text and medication details.\n'
                    '• AI extraction is for text transcription only — it does NOT provide medical diagnosis, treatment advice, or verify clinical accuracy.\n'
                    '• Missing or unclear fields will be highlighted for your manual review. Nothing is saved until you review and confirm.\n'
                    '• You can decline at any time and use instant On-Device OCR or manual entry.',
              style: const TextStyle(
                fontSize: 12.5,
                height: 1.45,
                color: Color(0xFF334155),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            key: const Key('ai_consent_cancel_button'),
            onPressed: () => Navigator.of(ctx).pop(false),
            child: Text(strings.cancel),
          ),
          ElevatedButton(
            key: const Key('ai_consent_confirm_button'),
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF087F8C),
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
              ),
            ),
            onPressed: () => Navigator.of(ctx).pop(true),
            child: Text(strings.iConsentAndExtract),
          ),
        ],
      ),
    );
    return consented == true;
  }

  Future<void> _requestConsentAndExtract() async {
    if (_selectedFile == null || _isExtracting) return;

    final consented = await _showExternalAiConsentDialog();
    if (!consented || !mounted) return;

    await _runGeminiExtraction();
  }

  Future<void> _runGeminiExtraction() async {
    final file = _selectedFile;
    if (file == null) return;

    setState(() {
      _isExtracting = true;
      _errorMessage = null;
      _isSetupError = false;
    });

    try {
      final aiService = ref.read(prescriptionAiServiceProvider);
      final result = await aiService.extractPrescription(file);

      if (!mounted) return;
      setState(() => _isExtracting = false);

      context.push(
        '/prescriptions/review',
        extra: <String, dynamic>{
          'items': result.medicines,
          'imagePath': file.path,
          'previewImagePaths': file.previewImagePaths,
          'rawText': result.rawText,
          'prescriptionDate': result.prescriptionDate,
          'mimeType': file.mimeType,
          'fileName': file.fileName,
          'extractionSource': result.extractionSource,
        },
      );
    } on PrescriptionExtractionException catch (e) {
      if (!mounted) return;
      setState(() {
        _isExtracting = false;
        _errorMessage = e.message;
        _isSetupError = e.isSetupError;
      });
    } on PrescriptionFileException catch (e) {
      if (!mounted) return;
      setState(() {
        _isExtracting = false;
        _errorMessage = e.message;
        _isSetupError = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _isExtracting = false;
        _errorMessage =
            'Prescription extraction failed unexpectedly. Please retry or review manually.';
        _isSetupError = false;
      });
    }
  }

  Future<void> _runLocalOcrFallback() async {
    final file = _selectedFile;
    if (file == null) return;

    setState(() {
      _isExtracting = true;
      _errorMessage = null;
    });

    try {
      final ocr = ref.read(ocrServiceProvider);
      final buffer = StringBuffer();
      final pathsToScan = file.previewImagePaths.isNotEmpty
          ? file.previewImagePaths
          : <String>[file.path];

      for (final imgPath in pathsToScan) {
        if (!imgPath.toLowerCase().endsWith('.pdf')) {
          final pageText = await ocr.extractTextFromImage(imgPath);
          if (pageText.trim().isNotEmpty) {
            buffer.writeln(pageText.trim());
          }
        }
      }

      final rawText = buffer.toString().trim();
      final parsedItems = PrescriptionParser.parse(rawText);
      final rxDate = PrescriptionParser.extractPrescriptionDate(rawText);

      if (!mounted) return;
      setState(() => _isExtracting = false);

      context.push(
        '/prescriptions/review',
        extra: <String, dynamic>{
          'items': parsedItems,
          'imagePath': file.path,
          'previewImagePaths': file.previewImagePaths,
          'rawText': rawText,
          'prescriptionDate': rxDate,
          'mimeType': file.mimeType,
          'fileName': file.fileName,
          'extractionSource': 'local_ocr_fallback',
        },
      );
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _isExtracting = false;
        _errorMessage =
            'Local OCR could not read this file. You can still proceed to manual entry with the preview.';
      });
    }
  }

  void _openManualReviewWithPreview() {
    final file = _selectedFile;
    context.push(
      '/prescriptions/review',
      extra: <String, dynamic>{
        'items': <PrescriptionMedicineItem>[],
        'imagePath': file?.path ?? '',
        'previewImagePaths': file?.previewImagePaths ?? const <String>[],
        'rawText': '',
        'prescriptionDate': '',
        'mimeType': file?.mimeType ?? 'image/jpeg',
        'fileName': file?.fileName ?? 'manual_prescription',
        'extractionSource': 'manual',
      },
    );
  }

  String _formatFileSize(int bytes) {
    if (bytes < 1024) return '$bytes B';
    final kb = bytes / 1024;
    if (kb < 1024) return '${kb.toStringAsFixed(1)} KB';
    final mb = kb / 1024;
    return '${mb.toStringAsFixed(2)} MB';
  }

  @override
  Widget build(BuildContext context) {
    final strings = ref.watch(appStringsProvider);
    const primaryTeal = Color(0xFF087F8C);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return Scaffold(
      appBar: AppBar(
        title: Text(strings.importPrescription),
        backgroundColor: isDark ? const Color(0xFF0F172A) : Colors.white,
        foregroundColor: isDark ? Colors.white : const Color(0xFF0F172A),
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Safety disclaimer banner
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: isDark
                    ? const Color(0xFF1E293B)
                    : const Color(0xFFF0FDFA),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: primaryTeal.withValues(alpha: 0.3)),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Icon(
                    Icons.verified_user_outlined,
                    color: primaryTeal,
                    size: 20,
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      strings.importPrescriptionSubtitle,
                      style: const TextStyle(fontSize: 12.5, height: 1.35),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Error Banner (File validation or Gemini backend error)
            if (_errorMessage != null) ...[
              Container(
                key: const Key('prescription_error_banner'),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFFFEF2F2),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: const Color(0xFFFCA5A5)),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Icon(
                          Icons.error_outline_rounded,
                          color: Color(0xFFDC2626),
                          size: 20,
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            _isSetupError
                                ? 'Backend Setup Required'
                                : 'Extraction / File Issue',
                            style: const TextStyle(
                              fontWeight: FontWeight.bold,
                              color: Color(0xFF991B1B),
                              fontSize: 13.5,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      _errorMessage!,
                      style: const TextStyle(
                        color: Color(0xFF7F1D1D),
                        fontSize: 12.5,
                        height: 1.35,
                      ),
                    ),
                    if (_selectedFile != null) ...[
                      const SizedBox(height: 12),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          if (_errorMessage != null &&
                              (_errorMessage!.toLowerCase().contains('signed') ||
                               _errorMessage!.toLowerCase().contains('sign in') ||
                               _errorMessage!.toLowerCase().contains('authentication')))
                            ElevatedButton.icon(
                              key: const Key('signin_redirect_button'),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFF087F8C),
                                foregroundColor: Colors.white,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(10),
                                ),
                              ),
                              onPressed: () => context.push('/auth'),
                              icon: const Icon(Icons.login_rounded, size: 16),
                              label: Text(strings.signInToAccount),
                            ),
                          OutlinedButton.icon(
                            key: const Key('retry_extraction_button'),
                            onPressed: _isExtracting
                                ? null
                                : _requestConsentAndExtract,
                            icon: const Icon(Icons.refresh_rounded, size: 16),
                            label: Text(strings.retryAiExtraction),
                          ),
                          if (!_selectedFile!.isPdf ||
                              _selectedFile!.previewImagePaths.isNotEmpty)
                            OutlinedButton.icon(
                              key: const Key('local_ocr_fallback_button'),
                              onPressed: _isExtracting
                                  ? null
                                  : _runLocalOcrFallback,
                              icon: const Icon(
                                Icons.document_scanner_outlined,
                                size: 16,
                              ),
                              label: Text(strings.useOnDeviceOcr),
                            ),
                          TextButton.icon(
                            key: const Key('manual_entry_fallback_button'),
                            onPressed: _isExtracting
                                ? null
                                : _openManualReviewWithPreview,
                            icon: const Icon(Icons.edit_note_rounded, size: 16),
                            label: Text(strings.enterManually),
                          ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 16),
            ],

            if (_isValidatingFile || _isExtracting)
              Container(
                padding: const EdgeInsets.all(36),
                decoration: BoxDecoration(
                  color: isDark ? const Color(0xFF1E293B) : Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(
                    color: isDark
                        ? const Color(0xFF334155)
                        : Colors.grey.shade200,
                  ),
                ),
                child: Column(
                  children: [
                    const CircularProgressIndicator(color: primaryTeal),
                    const SizedBox(height: 16),
                    Text(
                      _isValidatingFile
                          ? 'Validating document & rendering preview...'
                          : 'Extracting prescription fields with Gemini...',
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontWeight: FontWeight.w600,
                        fontSize: 14,
                      ),
                    ),
                  ],
                ),
              )
            else if (_selectedFile == null) ...[
              _buildSourceSelectionCard(primaryTeal, isDark),
              const SizedBox(height: 24),
              _buildSavedPrescriptionsSection(context, primaryTeal, isDark),
            ] else
              _buildPreviewAndActionCard(_selectedFile!, primaryTeal, isDark),
          ],
        ),
      ),
    );
  }

  Widget _buildSourceSelectionCard(Color primaryTeal, bool isDark) {
    final strings = ref.read(appStringsProvider);
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isDark ? const Color(0xFF334155) : Colors.grey.shade200,
        ),
      ),
      child: Column(
        children: [
          const Icon(
            Icons.document_scanner_outlined,
            size: 60,
            color: Color(0xFF087F8C),
          ),
          const SizedBox(height: 14),
          Text(
            strings.selectPrescriptionSource,
            style: TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: isDark ? Colors.white : const Color(0xFF0F172A),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            strings.selectPrescriptionSourceDesc,
            textAlign: TextAlign.center,
            style: const TextStyle(
              color: Color(0xFF64748B),
              fontSize: 13,
              height: 1.4,
            ),
          ),
          const SizedBox(height: 24),
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  key: const Key('pick_camera_button'),
                  onPressed: () => _pickImage(ImageSource.camera),
                  icon: const Icon(Icons.camera_alt_outlined),
                  label: Text(strings.camera),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: primaryTeal,
                    side: BorderSide(color: primaryTeal),
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: ElevatedButton.icon(
                  key: const Key('pick_gallery_button'),
                  onPressed: () => _pickImage(ImageSource.gallery),
                  icon: const Icon(Icons.photo_library_outlined),
                  label: Text(strings.gallery),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: primaryTeal,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              key: const Key('pick_pdf_button'),
              onPressed: _pickPdf,
              icon: const Icon(Icons.picture_as_pdf_outlined),
              label: Text(strings.uploadPdfDocument),
              style: OutlinedButton.styleFrom(
                foregroundColor: primaryTeal,
                side: BorderSide(color: primaryTeal),
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPreviewAndActionCard(
    SelectedPrescriptionFile file,
    Color primaryTeal,
    bool isDark,
  ) {
    final strings = ref.read(appStringsProvider);
    final previewPaths = file.previewImagePaths;
    final hasVisualPreview =
        previewPaths.isNotEmpty && File(previewPaths.first).existsSync();

    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1E293B) : Colors.white,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: isDark ? const Color(0xFF334155) : Colors.grey.shade200,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Icon(
                file.isPdf
                    ? Icons.picture_as_pdf_rounded
                    : Icons.image_outlined,
                color: primaryTeal,
              ),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      file.fileName,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 14,
                      ),
                    ),
                    Text(
                      '${_formatFileSize(file.sizeBytes)} • ${file.isPdf ? 'PDF (${file.pageCount} page${file.pageCount == 1 ? '' : 's'})' : 'Image'}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: Color(0xFF64748B),
                      ),
                    ),
                  ],
                ),
              ),
              IconButton(
                key: const Key('cancel_selected_file_button'),
                tooltip: strings.cancelAndRemoveFile,
                icon: const Icon(Icons.close_rounded, color: Color(0xFFDC2626)),
                onPressed: _cancelSelection,
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Visual Preview (Image or Multi-page PDF carousel)
          Container(
            height: 260,
            decoration: BoxDecoration(
              color: isDark ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.grey.shade300),
            ),
            clipBehavior: Clip.antiAlias,
            child: hasVisualPreview
                ? Stack(
                    children: [
                      PageView.builder(
                        itemCount: previewPaths.length,
                        onPageChanged: (idx) =>
                            setState(() => _currentPreviewPage = idx),
                        itemBuilder: (ctx, idx) {
                          return InteractiveViewer(
                            child: Image.file(
                              File(previewPaths[idx]),
                              fit: BoxFit.contain,
                            ),
                          );
                        },
                      ),
                      if (previewPaths.length > 1)
                        Positioned(
                          bottom: 10,
                          right: 10,
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: Colors.black87,
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Text(
                              'Page ${_currentPreviewPage + 1} of ${previewPaths.length}',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                        ),
                    ],
                  )
                : Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          file.isPdf
                              ? Icons.picture_as_pdf_outlined
                              : Icons.image_outlined,
                          size: 48,
                          color: primaryTeal,
                        ),
                        const SizedBox(height: 8),
                        Text(
                          file.isPdf
                              ? 'PDF Ready (${file.pageCount} page${file.pageCount == 1 ? '' : 's'})'
                              : 'Image Selected',
                          style: const TextStyle(fontWeight: FontWeight.w600),
                        ),
                      ],
                    ),
                  ),
          ),
          const SizedBox(height: 16),

          ElevatedButton.icon(
            key: const Key('extract_with_gemini_button'),
            style: ElevatedButton.styleFrom(
              backgroundColor: primaryTeal,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(vertical: 14),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(12),
              ),
            ),
            icon: const Icon(Icons.auto_awesome_rounded, size: 18),
            label: Text(
              strings.extractPrescriptionWithAi,
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            onPressed: _requestConsentAndExtract,
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: OutlinedButton.icon(
                  key: const Key('change_file_button'),
                  onPressed: _cancelSelection,
                  icon: const Icon(Icons.swap_horiz_rounded, size: 16),
                  label: Text(strings.cancelChooseAnother),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildSavedPrescriptionsSection(
    BuildContext context,
    Color primaryTeal,
    bool isDark,
  ) {
    final strings = ref.read(appStringsProvider);
    final prescriptionsAsync = ref.watch(userPrescriptionsProvider);
    final prescriptions = prescriptionsAsync.value ?? [];
    final cardBg = isDark ? const Color(0xFF1E293B) : Colors.white;
    final borderColor = isDark ? const Color(0xFF334155) : Colors.grey.shade200;
    final textPrimary = isDark
        ? const Color(0xFFF8FAFC)
        : const Color(0xFF0F172A);
    final textMuted = isDark
        ? const Color(0xFF94A3B8)
        : const Color(0xFF64748B);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            const Icon(
              Icons.folder_shared_outlined,
              size: 20,
              color: Color(0xFF087F8C),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                strings.savedPrescriptions,
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: textPrimary,
                ),
                overflow: TextOverflow.ellipsis,
              ),
            ),
            if (prescriptions.isNotEmpty) ...[
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: primaryTeal.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  strings.isUrdu ? '${prescriptions.length} محفوظ شدہ' : '${prescriptions.length} Stored',
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w700,
                    color: primaryTeal,
                  ),
                ),
              ),
            ],
          ],
        ),
        const SizedBox(height: 12),
        if (prescriptions.isEmpty)
          Container(
            padding: const EdgeInsets.symmetric(vertical: 24, horizontal: 16),
            decoration: BoxDecoration(
              color: cardBg,
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: borderColor),
            ),
            child: Center(
              child: Column(
                children: [
                  Icon(Icons.receipt_long_outlined, size: 38, color: textMuted),
                  const SizedBox(height: 8),
                  Text(
                    strings.noSavedPrescriptionsYet,
                    style: TextStyle(
                      fontWeight: FontWeight.w600,
                      fontSize: 14,
                      color: textPrimary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    strings.noSavedPrescriptionsDesc,
                    textAlign: TextAlign.center,
                    style: TextStyle(color: textMuted, fontSize: 12),
                  ),
                ],
              ),
            ),
          )
        else
          ...prescriptions.map((rx) {
            final isPdf =
                rx.mimeType.contains('pdf') ||
                rx.imagePath.toLowerCase().endsWith('.pdf');
            final dateStr = rx.prescriptionDate.isNotEmpty
                ? rx.prescriptionDate
                : '${rx.uploadedAt.day}/${rx.uploadedAt.month}/${rx.uploadedAt.year}';

            String medNames;
            if (rx.structuredMedicines.isNotEmpty) {
              final names = rx.structuredMedicines
                  .map(
                    (m) => (m['medicine_name'] ??
                            m['medicineName'] ??
                            m['name'] ??
                            '')
                        .toString()
                        .trim(),
                  )
                  .where((n) => n.isNotEmpty)
                  .toList();
              medNames = names.isNotEmpty
                  ? names.take(3).join(', ')
                  : 'Confirmed prescription record';
            } else if (rx.extractedMedicines.isNotEmpty) {
              medNames = rx.extractedMedicines.take(3).join(', ');
            } else {
              medNames = 'Confirmed prescription record';
            }

            return Material(
              color: Colors.transparent,
              child: Container(
                margin: const EdgeInsets.only(bottom: 10),
                decoration: BoxDecoration(
                  color: cardBg,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: borderColor),
                ),
                child: InkWell(
                  borderRadius: BorderRadius.circular(14),
                  onTap: () => _viewPrescriptionDetails(rx),
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Row(
                      children: [
                        Container(
                          width: 42,
                          height: 42,
                          decoration: BoxDecoration(
                            color: isPdf
                                ? const Color(0xFFEF4444).withValues(alpha: 0.12)
                                : primaryTeal.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Icon(
                            isPdf
                                ? Icons.picture_as_pdf_outlined
                                : Icons.image_outlined,
                            color:
                                isPdf ? const Color(0xFFEF4444) : primaryTeal,
                            size: 22,
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Wrap(
                                crossAxisAlignment: WrapCrossAlignment.center,
                                spacing: 6,
                                runSpacing: 2,
                                children: [
                                  Text(
                                    isPdf
                                        ? 'PDF Prescription'
                                        : 'Prescription Photo',
                                    style: TextStyle(
                                      fontWeight: FontWeight.w700,
                                      fontSize: 13.5,
                                      color: textPrimary,
                                    ),
                                  ),
                                  Text(
                                    '• $dateStr',
                                    style: TextStyle(
                                      fontSize: 11.5,
                                      color: textMuted,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 3),
                              Text(
                                medNames,
                                style: TextStyle(
                                  fontSize: 12,
                                  color: textMuted,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ],
                          ),
                        ),
                        IconButton(
                          icon: const Icon(Icons.visibility_outlined, size: 20),
                          tooltip: strings.viewPrescriptionDetails,
                          padding: const EdgeInsets.all(8),
                          constraints: const BoxConstraints(
                            minWidth: 36,
                            minHeight: 36,
                          ),
                          visualDensity: VisualDensity.compact,
                          onPressed: () => _viewPrescriptionDetails(rx),
                        ),
                        IconButton(
                          icon: const Icon(
                            Icons.delete_outline_rounded,
                            size: 20,
                            color: Colors.redAccent,
                          ),
                          tooltip: 'Delete Prescription',
                          padding: const EdgeInsets.all(8),
                          constraints: const BoxConstraints(
                            minWidth: 36,
                            minHeight: 36,
                          ),
                          visualDensity: VisualDensity.compact,
                          onPressed: () => _confirmDeletePrescription(rx),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            );
          }),
      ],
    );
  }

  Widget _buildClinicalDetailRow(String label, String value, bool isDark) {
    final textMuted =
        isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    final textPrimary =
        isDark ? const Color(0xFFF8FAFC) : const Color(0xFF0F172A);
    final isUnknown = value.toLowerCase() == 'unknown' || value.trim().isEmpty;

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 2.5),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 90,
            child: Text(
              label,
              style: TextStyle(
                fontSize: 12,
                color: textMuted,
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
          Expanded(
            child: Text(
              isUnknown ? 'Unknown' : value,
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: isUnknown ? FontWeight.normal : FontWeight.w600,
                color:
                    isUnknown ? textMuted.withValues(alpha: 0.8) : textPrimary,
                fontStyle: isUnknown ? FontStyle.italic : FontStyle.normal,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPrescriptionMedicineCard(
    Map<String, dynamic> item,
    bool isDark,
    Color primaryTeal,
  ) {
    final name = (item['medicine_name'] ??
            item['medicineName'] ??
            item['name'] ??
            '')
        .toString()
        .trim();
    final brand = (item['brand'] ?? '').toString().trim();
    final strength = (item['strength'] ?? '').toString().trim();
    final dosage = (item['dosage_instructions'] ??
            item['dosageInstructions'] ??
            item['dosage'] ??
            '')
        .toString()
        .trim();
    final route = (item['route'] ??
            item['dosage_form'] ??
            item['dosageForm'] ??
            '')
        .toString()
        .trim();
    final freq = (item['frequency'] ?? '').toString().trim();
    final duration = (item['duration'] ?? '').toString().trim();
    final durationDays = item['duration_days'] ?? item['durationDays'];
    final timing = (item['timing'] ?? '').toString().trim();
    final special = (item['special_instructions'] ??
            item['specialInstructions'] ??
            '')
        .toString()
        .trim();

    final effectiveStrength = strength.isNotEmpty ? strength : 'Unknown';
    final effectiveDosage = dosage.isNotEmpty
        ? dosage
        : (route.isNotEmpty ? route : 'Unknown');
    final effectiveFreq = freq.isNotEmpty ? freq : 'Unknown';
    final effectiveDuration = duration.isNotEmpty
        ? duration
        : (durationDays is num && durationDays > 0
            ? '$durationDays days'
            : 'Unknown');

    final displayName = name.isNotEmpty ? name : 'Prescribed Medicine';
    final hasBrandDiff =
        brand.isNotEmpty && brand.toLowerCase() != name.toLowerCase();
    final textPrimary =
        isDark ? const Color(0xFFF8FAFC) : const Color(0xFF0F172A);

    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(12),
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
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(
                  color: primaryTeal.withValues(alpha: 0.12),
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  Icons.medication_outlined,
                  size: 16,
                  color: primaryTeal,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  displayName + (hasBrandDiff ? ' ($brand)' : ''),
                  style: TextStyle(
                    fontWeight: FontWeight.bold,
                    fontSize: 13.5,
                    color: textPrimary,
                  ),
                ),
              ),
              if (effectiveStrength != 'Unknown')
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                  decoration: BoxDecoration(
                    color: primaryTeal.withValues(alpha: 0.12),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    effectiveStrength,
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: primaryTeal,
                    ),
                  ),
                ),
            ],
          ),
          const SizedBox(height: 8),
          Divider(
            height: 1,
            color: isDark ? const Color(0xFF334155) : const Color(0xFFE2E8F0),
          ),
          const SizedBox(height: 6),
          _buildClinicalDetailRow('Strength:', effectiveStrength, isDark),
          _buildClinicalDetailRow('Dosage:', effectiveDosage, isDark),
          _buildClinicalDetailRow('Frequency:', effectiveFreq, isDark),
          _buildClinicalDetailRow('Duration:', effectiveDuration, isDark),
          if (timing.isNotEmpty)
            _buildClinicalDetailRow('Timing:', timing, isDark),
          if (special.isNotEmpty)
            _buildClinicalDetailRow('Instructions:', special, isDark),
        ],
      ),
    );
  }

  Map<String, dynamic> _parseExtractedMedicineSummary(String text) {
    final parts = text.split('•').map((s) => s.trim()).toList();
    final first = parts.isNotEmpty ? parts[0] : text;

    final strengthMatch = RegExp(
      r'(\d+(?:\.\d+)?\s*(?:mg|g|mcg|ml|iu|%))\b',
      caseSensitive: false,
    ).firstMatch(first);
    String strength = strengthMatch != null ? strengthMatch.group(1)! : '';

    final brandMatch = RegExp(r'\(([^)]+)\)').firstMatch(first);
    String brand = brandMatch != null ? brandMatch.group(1)! : '';

    String name = first;
    if (brand.isNotEmpty) {
      name = name.replaceFirst('($brand)', '').trim();
    }
    if (strength.isNotEmpty) {
      name = name.replaceFirst(strength, '').trim();
    }
    name = name.trim();
    if (name.isEmpty) name = first;

    String frequency = parts.length > 1 ? parts[1] : '';
    String duration = parts.length > 2 ? parts[2] : '';

    return {
      'medicine_name': name,
      'brand': brand,
      'strength': strength,
      'dosage_instructions': '',
      'frequency': frequency,
      'duration': duration,
    };
  }

  void _viewPrescriptionDetails(PrescriptionModel rx) {
    final strings = ref.read(appStringsProvider);
    const primaryTeal = Color(0xFF087F8C);
    final isPdf =
        rx.mimeType.contains('pdf') ||
        rx.imagePath.toLowerCase().endsWith('.pdf');

    // Prepare medicine detail items
    final List<Map<String, dynamic>> medicineCards = [];
    if (rx.structuredMedicines.isNotEmpty) {
      medicineCards.addAll(rx.structuredMedicines);
    } else if (rx.extractedMedicines.isNotEmpty) {
      for (final text in rx.extractedMedicines) {
        medicineCards.add(_parseExtractedMedicineSummary(text));
      }
    }

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) {
        final cardBg = Theme.of(ctx).cardColor;
        final isDark = Theme.of(ctx).brightness == Brightness.dark;

        return DraggableScrollableSheet(
          initialChildSize: 0.65,
          maxChildSize: 0.92,
          minChildSize: 0.4,
          builder: (_, scrollCtrl) {
            return Container(
              decoration: BoxDecoration(
                color: cardBg,
                borderRadius: const BorderRadius.vertical(
                  top: Radius.circular(20),
                ),
              ),
              padding: const EdgeInsets.all(20),
              child: ListView(
                controller: scrollCtrl,
                children: [
                  Center(
                    child: Container(
                      width: 40,
                      height: 4,
                      decoration: BoxDecoration(
                        color: Colors.grey.shade400,
                        borderRadius: BorderRadius.circular(2),
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      const Icon(Icons.receipt_long, color: primaryTeal),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          strings.prescriptionDetails,
                          style: const TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: () => Navigator.pop(ctx),
                      ),
                    ],
                  ),
                  const Divider(),
                  if (rx.prescriptionDate.isNotEmpty) ...[
                    Text(
                      '${strings.prescriptionDateLabel}: ${rx.prescriptionDate}',
                      style: const TextStyle(fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 6),
                  ],
                  Text(
                    '${strings.isUrdu ? "اپ لوڈ:" : "Uploaded:"} ${rx.uploadedAt.day}/${rx.uploadedAt.month}/${rx.uploadedAt.year}',
                    style: const TextStyle(color: Colors.grey, fontSize: 13),
                  ),
                  const SizedBox(height: 16),

                  // Confirmed Medicine Details
                  Text(
                    '${strings.isUrdu ? "تصدیق شدہ ادویات" : "Confirmed Medications"} (${medicineCards.length}):',
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 15,
                    ),
                  ),
                  const SizedBox(height: 8),
                  if (medicineCards.isEmpty)
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      child: Text(
                        strings.noConfirmedMedicationsListed,
                        style: const TextStyle(color: Colors.grey),
                      ),
                    )
                  else
                    ...medicineCards.map(
                      (item) => _buildPrescriptionMedicineCard(
                        item,
                        isDark,
                        primaryTeal,
                      ),
                    ),

                  // Original Attachment Section
                  if (rx.imagePath.trim().isNotEmpty) ...[
                    const SizedBox(height: 16),
                    Text(
                      strings.originalAttachment,
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 15,
                        color: isDark ? Colors.white : const Color(0xFF0F172A),
                      ),
                    ),
                    const SizedBox(height: 8),
                    InkWell(
                      key: const Key('view_original_prescription_action'),
                      onTap: () => _showPrescriptionAttachmentDialog(
                        path: rx.imagePath,
                        mimeType: rx.mimeType,
                      ),
                      borderRadius: BorderRadius.circular(12),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 12,
                        ),
                        decoration: BoxDecoration(
                          color: primaryTeal.withValues(alpha: 0.08),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: primaryTeal.withValues(alpha: 0.25),
                          ),
                        ),
                        child: Row(
                          children: [
                            Container(
                              padding: const EdgeInsets.all(8),
                              decoration: BoxDecoration(
                                color: isPdf
                                    ? const Color(0xFFEF4444)
                                        .withValues(alpha: 0.12)
                                    : primaryTeal.withValues(alpha: 0.12),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Icon(
                                isPdf
                                    ? Icons.picture_as_pdf_outlined
                                    : Icons.image_outlined,
                                color: isPdf
                                    ? const Color(0xFFEF4444)
                                    : primaryTeal,
                                size: 22,
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    strings.viewOriginalPrescription,
                                    style: const TextStyle(
                                      fontSize: 13.5,
                                      fontWeight: FontWeight.bold,
                                      color: primaryTeal,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    isPdf
                                        ? (strings.isUrdu ? 'اصل منسلک پی ڈی ایف' : 'Original PDF Attachment')
                                        : (strings.isUrdu ? 'اصل اسکین شدہ تصویر' : 'Original Scanned Image'),
                                    style: TextStyle(
                                      fontSize: 11.5,
                                      color: isDark
                                          ? const Color(0xFF94A3B8)
                                          : const Color(0xFF64748B),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 8),
                            Icon(
                              Icons.open_in_new_rounded,
                              size: 18,
                              color: primaryTeal,
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            );
          },
        );
      },
    );
  }

  Future<void> _confirmDeletePrescription(PrescriptionModel rx) async {
    final strings = ref.read(appStringsProvider);
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: Text(strings.deletePrescriptionTitle),
        content: Text(
          strings.deletePrescriptionConfirmPrompt,
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: Text(strings.cancel),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.redAccent,
              foregroundColor: Colors.white,
            ),
            onPressed: () => Navigator.pop(ctx, true),
            child: Text(strings.delete),
          ),
        ],
      ),
    );

    if (confirmed == true && mounted) {
      final user = ref.read(authStateProvider).value;
      final uid = user?.uid ?? '';
      try {
        await ref
            .read(medicationRepositoryProvider)
            .deletePrescription(rx, currentUserId: uid);
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text(strings.prescriptionDeletedSuccess),
              behavior: SnackBarBehavior.floating,
            ),
          );
        }
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('${strings.couldNotDeletePrescription} ${strings.formatUserError(e)}'),
              behavior: SnackBarBehavior.floating,
            ),
          );
        }
      }
    }
  }

  void _showPrescriptionAttachmentDialog({
    required String path,
    required String mimeType,
  }) {
    final strings = ref.read(appStringsProvider);
    final cleanPath = path.trim();
    if (cleanPath.isEmpty) return;
    final isPdf = mimeType.contains('pdf') || cleanPath.toLowerCase().endsWith('.pdf');
    final isRemote = cleanPath.startsWith('http://') || cleanPath.startsWith('https://');

    showDialog(
      context: context,
      builder: (ctx) => Dialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        clipBehavior: Clip.antiAlias,
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 600, maxHeight: 600),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              AppBar(
                title: Text(
                  isPdf
                      ? (strings.isUrdu ? 'پی ڈی ایف دستاویز' : 'PDF Document')
                      : (strings.isUrdu ? 'نسخے کی تصویر' : 'Prescription Image'),
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
                automaticallyImplyLeading: false,
                actions: [
                  if (isRemote)
                    IconButton(
                      icon: const Icon(Icons.open_in_new),
                      tooltip: strings.openLink,
                      onPressed: () {
                        const MethodChannel('com.medscan.pro/document_picker')
                            .invokeMethod('launchExternalUri', {'uri': cleanPath});
                      },
                    ),
                  IconButton(
                    icon: const Icon(Icons.close),
                    onPressed: () => Navigator.pop(ctx),
                  ),
                ],
              ),
              Flexible(
                child: isPdf
                    ? SingleChildScrollView(
                        padding: const EdgeInsets.all(24),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(
                              Icons.picture_as_pdf_rounded,
                              size: 64,
                              color: Color(0xFFEF4444),
                            ),
                            const SizedBox(height: 12),
                            Text(
                              cleanPath.split('/').last.split('\\').last,
                              style: const TextStyle(fontWeight: FontWeight.bold),
                              textAlign: TextAlign.center,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                            ),
                            const SizedBox(height: 16),
                            ElevatedButton.icon(
                              onPressed: () {
                                final uri =
                                    isRemote ? cleanPath : 'file://$cleanPath';
                                const MethodChannel(
                                  'com.medscan.pro/document_picker',
                                ).invokeMethod('launchExternalUri', {
                                  'uri': uri,
                                });
                              },
                              icon: const Icon(Icons.open_in_new, size: 18),
                              label: Text(strings.openPdfSystemViewer),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: const Color(0xFF087F8C),
                                foregroundColor: Colors.white,
                              ),
                            ),
                          ],
                        ),
                      )
                    : InteractiveViewer(
                        panEnabled: true,
                        minScale: 0.5,
                        maxScale: 4.0,
                        child: isRemote
                            ? Image.network(
                                cleanPath,
                                fit: BoxFit.contain,
                                loadingBuilder: (c, child, progress) =>
                                    progress == null
                                        ? child
                                        : const Center(
                                            child: Padding(
                                              padding: EdgeInsets.all(32),
                                              child:
                                                  CircularProgressIndicator(),
                                            ),
                                          ),
                                errorBuilder:
                                    (context, error, stackTrace) =>
                                        Center(
                                  child: Padding(
                                    padding: const EdgeInsets.all(32),
                                    child: Text(
                                      strings.unableLoadPrescriptionCloud,
                                      textAlign: TextAlign.center,
                                    ),
                                  ),
                                ),
                              )
                            : (File(cleanPath).existsSync()
                                ? Image.file(
                                    File(cleanPath),
                                    fit: BoxFit.contain,
                                    errorBuilder:
                                        (context, error, stackTrace) =>
                                            Center(
                                      child: Padding(
                                        padding: const EdgeInsets.all(32),
                                        child: Text(
                                          strings.originalFileCouldNotBeDisplayed,
                                          textAlign: TextAlign.center,
                                        ),
                                      ),
                                    ),
                                  )
                                : Center(
                                    child: Padding(
                                      padding: const EdgeInsets.all(32),
                                      child: Text(
                                        strings.originalFileNotFoundLocal,
                                        textAlign: TextAlign.center,
                                      ),
                                    ),
                                  )),
                      ),
              ),
            ],
          ),
        ),
      ),
    );
  }

}
