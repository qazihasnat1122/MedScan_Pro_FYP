import { z } from 'zod';
import { ALERT_LEVELS } from '@/lib/types/roles';

export const AlertCreationSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  level: z.enum(ALERT_LEVELS),
  relatedMedicineId: z.string().optional(),
  relatedBatchId: z.string().optional(),
});

export type AlertCreationInput = z.infer<typeof AlertCreationSchema>;
