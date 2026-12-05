import { z } from 'zod';
import { BATCH_STATUSES } from '@/lib/types/roles';

export const BatchSubmissionSchema = z.object({
  batchNumber: z.string().min(1, 'Batch number is required'),
  medicineId: z.string().min(1, 'Medicine ID is required'),
  identifiers: z.array(z.string()).min(1, 'At least one barcode or identifier is required'),
  manufacturingDate: z.string().datetime({ message: 'Invalid ISO date for manufacturing date' }),
  expiryDate: z.string().datetime({ message: 'Invalid ISO date for expiry date' }),
});

export const BatchReviewSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  rejectionReason: z.string().optional(),
});

export const PriceSubmissionSchema = z.object({
  medicineId: z.string().min(1, 'Medicine ID is required'),
  proposedPrice: z.number().positive('Proposed price must be positive'),
  justification: z.string().optional(),
});

export const PriceReviewSchema = z
  .object({
    status: z.enum(['approved', 'rejected']),
    rejectionReason: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.status === 'rejected') {
        return Boolean(data.rejectionReason && data.rejectionReason.trim().length > 0);
      }
      return true;
    },
    {
      message: 'A non-empty rejection reason is required when rejecting a price proposal.',
      path: ['rejectionReason'],
    }
  );

export const RecallRequestSchema = z.object({
  batchId: z.string().min(1, 'Batch ID is required'),
  medicineId: z.string().min(1, 'Medicine ID is required'),
  reason: z.string().min(5, 'Detailed reason for recall is required'),
});

export const RecallExecutionSchema = z.object({
  action: z.enum(['approve_and_execute', 'reject']),
  rejectionReason: z.string().optional(),
});

export type BatchSubmissionInput = z.infer<typeof BatchSubmissionSchema>;
export type BatchReviewInput = z.infer<typeof BatchReviewSchema>;
export type PriceSubmissionInput = z.infer<typeof PriceSubmissionSchema>;
export type PriceReviewInput = z.infer<typeof PriceReviewSchema>;
export type RecallRequestInput = z.infer<typeof RecallRequestSchema>;
export type RecallExecutionInput = z.infer<typeof RecallExecutionSchema>;
