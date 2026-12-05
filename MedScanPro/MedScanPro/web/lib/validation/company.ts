import { z } from 'zod';
import { COMPANY_ROLES, COMPANY_STATUSES } from '@/lib/types/roles';

export const CompanyRegistrationSchema = z.object({
  companyName: z.string().min(2, 'Company name is required'),
  registrationNumber: z.string().min(2, 'Registration number is required'),
  address: z.string().min(5, 'Address is required'),
  contactEmail: z.string().email('Invalid email address'),
  contactPhone: z.string().optional(),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
});

export const CompanySelfRegistrationSchema = z
  .object({
    companyName: z
      .string()
      .trim()
      .min(2, 'Company legal name must be at least 2 characters')
      .max(100, 'Company legal name cannot exceed 100 characters'),
    registrationNumber: z
      .string()
      .trim()
      .min(2, 'Registration / License number must be at least 2 characters')
      .max(50, 'Registration / License number cannot exceed 50 characters')
      .regex(/^[A-Za-z0-9\-_./\s]+$/, 'Registration number may only contain alphanumeric characters, hyphens, and slashes'),
    contactEmail: z
      .string()
      .trim()
      .toLowerCase()
      .email('Please provide a valid official email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .max(128, 'Password cannot exceed 128 characters'),
    confirmPassword: z.string(),
    address: z
      .string()
      .trim()
      .min(5, 'Address must be at least 5 characters')
      .max(200, 'Address cannot exceed 200 characters')
      .optional()
      .or(z.literal('')),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const CompanyStatusUpdateSchema = z.object({
  status: z.enum(COMPANY_STATUSES),
  reason: z.string().optional(),
});

export const CompanyMemberInviteSchema = z.object({
  email: z.string().email('Invalid email address'),
  companyRole: z.enum(COMPANY_ROLES),
});

export type CompanyRegistrationInput = z.infer<typeof CompanyRegistrationSchema>;
export type CompanySelfRegistrationInput = z.infer<typeof CompanySelfRegistrationSchema>;
export type CompanyStatusUpdateInput = z.infer<typeof CompanyStatusUpdateSchema>;
export type CompanyMemberInviteInput = z.infer<typeof CompanyMemberInviteSchema>;
