import { z } from 'zod';
import { objectIdSchema, optionalImageAssetSchema } from './common';

export const createReviewSchema = z.object({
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
    .int()
    .min(1, 'Rating must be between 1 and 5.')
    .max(5, 'Rating must be between 1 and 5.')
    .default(5),
  message: z
    .string()
    .trim()
    .min(10, 'Review message should be at least 10 characters.')
    .max(2000, 'Review message cannot exceed 2,000 characters.'),
  project: objectIdSchema.nullable().optional(),
  order: z.coerce.number().int().default(0),
  isVisible: z.boolean().default(true),
});

export const updateReviewSchema = createReviewSchema.partial();

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;

