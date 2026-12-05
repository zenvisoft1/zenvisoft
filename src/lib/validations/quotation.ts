import { z } from 'zod';
import { honeypotSchema } from './common';

/**
 * Strips ASCII control characters from single-line strings and trims whitespace.
 */
export function sanitizeSingleLine(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Normalizes line endings, strips non-printable control characters (preserving \n and \t), and trims.
 */
export function sanitizeMultiLine(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

export const quotationStatusSchema = z.enum([
  'new',
  'contacted',
  'in_discussion',
  'won',
  'lost',
]);

export const preferredContactOptions = [
  'Email',
  'WhatsApp',
  'Video call',
] as const;

export type PreferredContactMethod = (typeof preferredContactOptions)[number];

export const preferredContactSchema = z.enum(preferredContactOptions);

const TIMEZONE_REGEX = /^[A-Za-z0-9/_+-]*$/;

export const publicQuotationSubmissionSchema = z.object({
  fullName: z.preprocess(
    sanitizeSingleLine,
    z
      .string()
      .min(2, 'Please enter your full name.')
      .max(120, 'Name cannot exceed 120 characters.')
  ),
  email: z.preprocess(
    (v) => sanitizeSingleLine(v).toLowerCase(),
    z
      .string()
      .min(1, 'Please enter your work email.')
      .email('Please enter a valid email address.')
      .max(160, 'Email cannot exceed 160 characters.')
  ),
  company: z.preprocess(
    sanitizeSingleLine,
    z
      .string()
      .max(140, 'Company name cannot exceed 140 characters.')
      .optional()
      .default('')
  ),
  phone: z.preprocess(
    sanitizeSingleLine,
    z
      .string()
      .max(50, 'Phone number cannot exceed 50 characters.')
      .optional()
      .default('')
  ),
  service: z.preprocess(
    sanitizeSingleLine,
    z
      .string()
      .min(1, 'Please select a service.')
      .max(160, 'Service name cannot exceed 160 characters.')
  ),
  budget: z.preprocess(
    sanitizeSingleLine,
    z
      .string()
      .max(80, 'Investment range cannot exceed 80 characters.')
      .optional()
      .default('')
  ),
  timeline: z.preprocess(
    sanitizeSingleLine,
    z
      .string()
      .max(80, 'Timeline cannot exceed 80 characters.')
      .optional()
      .default('')
  ),
  preferredContact: z.preprocess(
    (v) => {
      const cleaned = sanitizeSingleLine(v);
      return cleaned === '' ? undefined : cleaned;
    },
    preferredContactSchema.default('Email')
  ),
  referenceLink: z.preprocess(
    sanitizeSingleLine,
    z
      .string()
      .max(500, 'Reference link cannot exceed 500 characters.')
      .refine(
        (val) => {
          if (!val) return true;
          try {
            const parsed = new URL(val);
            return parsed.protocol === 'https:' && Boolean(parsed.hostname);
          } catch {
            return false;
          }
        },
        { message: 'Please enter a valid https:// URL (or leave empty).' }
      )
      .optional()
      .default('')
  ),
  timezone: z.preprocess(
    sanitizeSingleLine,
    z
      .string()
      .max(64, 'Timezone cannot exceed 64 characters.')
      .regex(TIMEZONE_REGEX, 'Timezone contains invalid characters.')
      .optional()
      .default('')
  ),
  details: z.preprocess(
    sanitizeMultiLine,
    z
      .string()
      .min(20, 'Please share a few more details (at least 20 characters).')
      .max(3000, 'Requirements cannot exceed 3,000 characters.')
  ),
});

export const createQuotationSchema = publicQuotationSubmissionSchema.extend({
  status: quotationStatusSchema.default('new'),
  adminNotes: z.preprocess(
    sanitizeMultiLine,
    z
      .string()
      .max(5000, 'Admin notes cannot exceed 5,000 characters.')
      .default('')
  ),
  source: z.preprocess(
    sanitizeSingleLine,
    z.string().max(80).default('contact-form')
  ),
  isArchived: z.boolean().default(false),
  isRead: z.boolean().default(false),
  website: honeypotSchema,
});

export const updateQuotationSchema = createQuotationSchema
  .omit({ website: true })
  .partial();

export type PublicQuotationSubmissionInput = z.infer<
  typeof publicQuotationSubmissionSchema
>;
export type CreateQuotationInput = z.infer<typeof createQuotationSchema>;
export type UpdateQuotationInput = z.infer<typeof updateQuotationSchema>;
