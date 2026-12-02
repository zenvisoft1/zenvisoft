import { z } from 'zod';
import { objectIdSchema, optionalImageAssetSchema } from './common';

export const REVIEW_MESSAGE_MAX_LENGTH = 600;

export const reviewSourceSchema = z.enum([
  'direct',
  'upwork',
  'fiverr',
  'clutch',
  'linkedin',
  'other',
]);

export const optionalHttpsUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (val === '') return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    'Source URL must be a valid https:// link (or leave empty).'
  )
  .default('');

const optionalProjectIdSchema = z.preprocess(
  (val) => {
    if (val === '' || val === undefined || val === null) return null;
    return typeof val === 'string' ? val.trim() : val;
  },
  objectIdSchema.nullable().default(null)
);

const baseReviewObjectSchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(2, 'Client name must be at least 2 characters.')
    .max(120, 'Client name cannot exceed 120 characters.'),
  clientRole: z
    .string()
    .trim()
    .min(2, 'Client role is required.')
    .max(140, 'Client role cannot exceed 140 characters.'),
  company: z
    .string()
    .trim()
    .max(140, 'Company name cannot exceed 140 characters.')
    .default(''),
  country: z
    .string()
    .trim()
    .max(100, 'Country name cannot exceed 100 characters.')
    .default(''),
  avatar: optionalImageAssetSchema.default({ url: '', publicId: '' }),
  rating: z.coerce
    .number()
    .int('Rating must be a whole number from 1 to 5.')
    .min(1, 'Rating must be between 1 and 5.')
    .max(5, 'Rating must be between 1 and 5.')
    .default(5),
  message: z
    .string()
    .trim()
    .min(10, 'Review text must be at least 10 characters.')
    .max(
      REVIEW_MESSAGE_MAX_LENGTH,
      `Review text cannot exceed ${REVIEW_MESSAGE_MAX_LENGTH} characters.`
    ),
  project: optionalProjectIdSchema,
  source: reviewSourceSchema.default('direct'),
  sourceUrl: optionalHttpsUrlSchema,
  hasClientPermission: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  order: z.coerce
    .number()
    .int('Display order must be a whole number.')
    .min(0, 'Display order cannot be negative.')
    .default(0),
  isVisible: z.boolean().default(false),
});

export const createReviewSchema = baseReviewObjectSchema.superRefine(
  (data, ctx) => {
    if (data.isVisible && !data.hasClientPermission) {
      ctx.addIssue({
        code: 'custom',
        path: ['isVisible'],
        message:
          "You must confirm the client's permission before making this review visible.",
      });
    }
  }
);

export const updateReviewSchema = baseReviewObjectSchema
  .partial()
  .superRefine((data, ctx) => {
    if (data.isVisible === true && data.hasClientPermission === false) {
      ctx.addIssue({
        code: 'custom',
        path: ['isVisible'],
        message:
          "You must confirm the client's permission before making this review visible.",
      });
    }
  });

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
