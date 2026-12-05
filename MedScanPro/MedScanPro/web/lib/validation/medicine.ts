import { z } from 'zod';

export const MedicineSubmissionSchema = z.object({
  medicineName: z.string().min(1, 'Medicine name is required'),
  genericName: z.string().min(1, 'Generic name is required'),
  brandName: z.string().min(1, 'Brand name is required'),
  companyName: z.string().min(1, 'Company name is required'),
  strength: z.string().min(1, 'Strength is required'),
  dosageForm: z.string().min(1, 'Dosage form is required'),
  registrationInfo: z.string().min(1, 'Registration info is required'),
  packSize: z.string().min(1, 'Pack size is required'),
  indications: z.string().min(1, 'Indications are required'),
  storageCondition: z.string().min(1, 'Storage condition is required'),
  precautions: z.string().min(1, 'Precautions are required'),
  description: z.string().min(1, 'Description is required'),
  referencePrice: z.number().positive('Reference price must be positive'),
});

export const MedicineReviewSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  rejectionReason: z.string().optional(),
});

export type MedicineSubmissionInput = z.infer<typeof MedicineSubmissionSchema>;
export type MedicineReviewInput = z.infer<typeof MedicineReviewSchema>;
