import { z } from 'zod';
import { honeypotSchema } from './common';

export const quotationStatusSchema = z.enum([
  'new',
  'contacted',
  'in_discussion',
  'won',
  'lost',
]);

export const createQuotationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(120, 'Name cannot exceed 120 characters.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(160, 'Email cannot exceed 160 characters.'),
  company: z
    .string()
    .trim()
    .max(140, 'Company name cannot exceed 140 characters.')
    .optional()
    .default(''),
  phone: z
    .string()
    .trim()
    .max(50, 'Phone number cannot exceed 50 characters.')
    .optional()
    .default(''),
  service: z
    .string()
    .trim()
    .min(1, 'Please select a service.')
    .max(140, 'Service name cannot exceed 140 characters.'),
  budget: z
    .string()
    .trim()
    .max(80, 'Investment range cannot exceed 80 characters.')
    .optional()
    .default(''),
  timeline: z
    .string()
    .trim()
    .max(80, 'Timeline cannot exceed 80 characters.')
    .optional()
    .default(''),
  details: z
    .string()
    .trim()
    .min(20, 'Please share a few more details (at least 20 characters).')
    .max(5000, 'Requirements cannot exceed 5,000 characters.'),
  status: quotationStatusSchema.default('new'),
  adminNotes: z
    .string()
    .trim()
    .max(5000, 'Admin notes cannot exceed 5,000 characters.')
    .default(''),
  source: z.string().trim().max(80).default('contact-form'),
  isArchived: z.boolean().default(false),
  website: honeypotSchema,
});

export const updateQuotationSchema = createQuotationSchema
  .omit({ website: true })
  .partial();

export type CreateQuotationInput = z.infer<typeof createQuotationSchema>;
export type UpdateQuotationInput = z.infer<typeof updateQuotationSchema>;

