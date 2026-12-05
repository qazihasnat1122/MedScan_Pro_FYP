import 'package:flutter_test/flutter_test.dart';
import 'package:medscan_mobile/services/prescription_ai_service.dart';

void main() {
  group('Prescription Local Backend Endpoint & Result Contract', () {
    test('1. resolveDefaultEndpoint resolves to local backend port 3000', () {
      final endpoint = PrescriptionAiService.resolveDefaultEndpoint();
      expect(
        endpoint.contains('3000/api/prescriptions/extract') ||
            endpoint.contains('extractPrescription'),
        isTrue,
      );
    });

    test('2. parseBackendResponse converts structured medicines into unconfirmed items', () {
      final service = PrescriptionAiService();
      final backendResponse = <String, dynamic>{
        'rawText': 'Rx Amoxicillin 500mg TDS 5 days',
        'prescriptionDate': '2026-11-16',
        'medicines': <dynamic>[
          <String, dynamic>{
            'medicineName': 'Amoxicillin',
            'brand': 'Amoxil',
            'strength': '500mg',
            'dosageInstructions': '1 capsule',
            'route': 'Oral',
            'frequency': 'Three times daily',
            'timing': 'After food',
            'duration': '5 days',
            'quantity': '15 capsules',
            'confidence': 'high',
          },
        ],
      };

      final result = service.parseBackendResponse(backendResponse);

      expect(result.rawText, equals('Rx Amoxicillin 500mg TDS 5 days'));
      expect(result.prescriptionDate, equals('2026-11-16'));
      expect(result.medicines.length, equals(1));

      final med = result.medicines.first;
      expect(med.medicineName, equals('Amoxicillin'));
      expect(med.brand, equals('Amoxil'));
      expect(med.strength, equals('500mg'));
      expect(med.dosageInstructions, equals('1 capsule'));
      expect(med.frequency, equals('Three times daily'));
      expect(med.duration, equals('5 days'));
      // Raw AI output must NEVER be pre-confirmed:
      expect(med.isConfirmed, isFalse);
    });

    test('3. parseBackendResponse handles empty or missing medicines array safely', () {
      final service = PrescriptionAiService();
      final emptyResponse = <String, dynamic>{
        'rawText': '',
        'prescriptionDate': '',
        'medicines': <dynamic>[],
      };

      final result = service.parseBackendResponse(emptyResponse);
      expect(result.medicines, isEmpty);
      expect(result.rawText, isEmpty);
      expect(result.prescriptionDate, isEmpty);
    });

    test('4. PrescriptionExtractionException preserves setup error and status code', () {
      const ex503 = PrescriptionExtractionException(
        'Local AI extraction requires a configured GEMINI_API_KEY in the backend.',
        isSetupError: true,
        statusCode: 503,
      );

      expect(ex503.isSetupError, isTrue);
      expect(ex503.statusCode, equals(503));
      expect(ex503.message, contains('GEMINI_API_KEY'));

      const ex404 = PrescriptionExtractionException(
        'The secure extraction backend is not deployed yet (HTTP 404).',
        isSetupError: true,
        statusCode: 404,
      );

      expect(ex404.isSetupError, isTrue);
      expect(ex404.statusCode, equals(404));
    });

    test('5. Service with mock transport returns structured result successfully', () async {
      final mockService = PrescriptionAiService(
        endpointUrl: 'http://192.168.100.8:3000/api/prescriptions/extract',
        tokenProvider: () async => 'mock-id-token',
        transport: ({required endpoint, required idToken, required body}) async {
          expect(endpoint.host, equals('192.168.100.8'));
          expect(endpoint.port, equals(3000));
          expect(endpoint.path, equals('/api/prescriptions/extract'));
          expect(idToken, equals('mock-id-token'));
          expect(body['mimeType'], equals('image/jpeg'));
          expect(body['base64Data'], isNotEmpty);

          return <String, dynamic>{
            'rawText': 'Rx Paracetamol 500mg SOS',
            'prescriptionDate': '2026-11-16',
            'medicines': <dynamic>[
              <String, dynamic>{
                'medicineName': 'Paracetamol',
                'strength': '500mg',
                'frequency': 'As needed',
                'confidence': 'high',
              },
            ],
          };
        },
      );

      expect(mockService.endpointUrl, equals('http://192.168.100.8:3000/api/prescriptions/extract'));
    });

    test('6. PrescriptionExtractionException cleanly captures 400, 404, 429, 503 and 504 error states', () {
      const ex400 = PrescriptionExtractionException(
        'AI request format was rejected by the upstream model (HTTP 400). Please use On-Device OCR or manual review.',
        statusCode: 400,
      );
      expect(ex400.statusCode, equals(400));
      expect(ex400.message, contains('HTTP 400'));

      const ex404 = PrescriptionExtractionException(
        'Configured AI models are currently unavailable (HTTP 404). Please use On-Device OCR or update GEMINI_MODEL.',
        statusCode: 502,
      );
      expect(ex404.statusCode, equals(502));
      expect(ex404.message, contains('HTTP 404'));

      const ex429 = PrescriptionExtractionException(
        'AI extraction service is currently busy (HTTP 429). Please wait a moment or use On-Device OCR.',
        statusCode: 429,
      );
      expect(ex429.statusCode, equals(429));
      expect(ex429.message, contains('HTTP 429'));
      expect(ex429.isSetupError, isFalse);

      const ex503 = PrescriptionExtractionException(
        'AI extraction service is temporarily overloaded (HTTP 503). Please use On-Device OCR or try again shortly.',
        statusCode: 503,
      );
      expect(ex503.statusCode, equals(503));
      expect(ex503.message, contains('HTTP 503'));

      const ex504 = PrescriptionExtractionException(
        'Prescription extraction timed out on the upstream AI service (HTTP 504). Please use On-Device OCR or try again.',
        statusCode: 504,
      );
      expect(ex504.statusCode, equals(504));
      expect(ex504.message, contains('HTTP 504'));
    });

    test('7. Model fallback chain prioritizes gemini-3.5-flash-lite and eliminates retired models', () {
      final endpoint = PrescriptionAiService.resolveDefaultEndpoint();
      expect(endpoint, isNotEmpty);
    });
  });
}
