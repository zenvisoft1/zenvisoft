import { z } from 'zod';

export const imageAssetSchema = z.object({
  url: z.string().trim().url('Please provide a valid image URL.'),
  publicId: z.string().trim().default(''),
});

export const optionalImageAssetSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^https?:\/\/.+/.test(val),
      'Please provide a valid image URL or leave empty.'
    )
    .default(''),
  publicId: z.string().trim().default(''),
});

export const seoSchema = z.object({
  title: z
    .string()
    .trim()
    .max(160, 'SEO title cannot exceed 160 characters.')
    .optional()
    .default(''),
  description: z
    .string()
    .trim()
    .max(320, 'SEO description cannot exceed 320 characters.')
    .optional()
    .default(''),
});

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid document ID.');

export const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || /^https?:\/\/.+/.test(val),
    'Please enter a valid URL starting with http:// or https://.'
  )
  .optional()
  .default('');

export const honeypotSchema = z
  .string()
  .max(0, 'Automated submissions are not allowed.')
  .optional()
  .default('');

