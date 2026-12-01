import { z } from 'zod';
import {
  imageAssetSchema,
  objectIdSchema,
  optionalImageAssetSchema,
  optionalUrlSchema,
  seoSchema,
} from './common';

export const projectResultSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, 'Metric label is required.')
    .max(100, 'Metric label cannot exceed 100 characters.'),
  value: z
    .string()
    .trim()
    .min(1, 'Metric value is required.')
    .max(80, 'Metric value cannot exceed 80 characters.'),
});

export const createProjectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Case study title must be at least 2 characters.')
    .max(180, 'Case study title cannot exceed 180 characters.'),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens.')
    .max(200)
    .optional(),
  clientName: z
    .string()
    .trim()
    .max(140, 'Client name cannot exceed 140 characters.')
    .default(''),
  clientCountry: z
    .string()
    .trim()
    .max(100, 'Client country cannot exceed 100 characters.')
    .default(''),
  category: z
    .string()
    .trim()
    .min(2, 'Category is required.')
    .max(80, 'Category cannot exceed 80 characters.')
    .default('SaaS'),
  services: z.array(objectIdSchema).default([]),
  summary: z
    .string()
    .trim()
    .min(10, 'Summary must be at least 10 characters.')
    .max(1000, 'Summary cannot exceed 1,000 characters.'),
  challenge: z.string().trim().max(5000).default(''),
  solution: z.string().trim().max(5000).default(''),
  results: z.array(projectResultSchema).default([]),
  techStack: z.array(z.string().trim().min(1)).default([]),
  thumbnail: optionalImageAssetSchema.default({ url: '', publicId: '' }),
  gallery: z.array(imageAssetSchema).default([]),
  liveUrl: optionalUrlSchema,
  year: z.coerce
    .number()
    .int()
    .min(2000, 'Year must be 2000 or later.')
    .max(2100, 'Year seems invalid.')
    .default(new Date().getFullYear()),
  seo: seoSchema.default({ title: '', description: '' }),
  order: z.coerce.number().int().default(0),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export const updateProjectSchema = createProjectSchema.partial();

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

