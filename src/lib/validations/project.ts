import { z } from 'zod';
import {
  imageAssetSchema,
  optionalUrlSchema,
  seoSchema,
} from './common';

export const PROJECT_STATUSES = ['draft', 'published'] as const;

export const PROJECT_SHORT_DESC_MAX = 500;
export const PROJECT_SECTION_MAX = 6000;

const projectOptionalImageSchema = z.object({
  url: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^https?:\/\/.+/.test(val) || /^\/[^/]/.test(val),
      'Please provide a valid image URL or leave empty.'
    )
    .default(''),
  publicId: z.string().trim().default(''),
});

export const projectMetricSchema = z.object({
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

export const projectTestimonialSchema = z.object({
  quote: z
    .string()
    .trim()
    .max(800, 'Testimonial quote cannot exceed 800 characters.')
    .default(''),
  authorName: z
    .string()
    .trim()
    .max(120, 'Author name cannot exceed 120 characters.')
    .default(''),
  authorRole: z
    .string()
    .trim()
    .max(140, 'Author role cannot exceed 140 characters.')
    .default(''),
});

export const projectInputSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, 'Project title must be at least 2 characters.')
      .max(180, 'Project title cannot exceed 180 characters.'),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .refine(
        (val) => val === '' || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
        'Slug must contain only lowercase letters, numbers, and hyphens.'
      )
      .max(200, 'Slug cannot exceed 200 characters.')
      .default(''),
    shortDescription: z
      .string()
      .trim()
      .max(
        PROJECT_SHORT_DESC_MAX,
        `Short description cannot exceed ${PROJECT_SHORT_DESC_MAX} characters.`
      )
      .default(''),
    problem: z
      .string()
      .trim()
      .max(
        PROJECT_SECTION_MAX,
        `Problem description cannot exceed ${PROJECT_SECTION_MAX} characters.`
      )
      .default(''),
    solution: z
      .string()
      .trim()
      .max(
        PROJECT_SECTION_MAX,
        `Solution description cannot exceed ${PROJECT_SECTION_MAX} characters.`
      )
      .default(''),
    result: z
      .string()
      .trim()
      .max(
        PROJECT_SECTION_MAX,
        `Result description cannot exceed ${PROJECT_SECTION_MAX} characters.`
      )
      .default(''),
    metrics: z.array(projectMetricSchema).max(12).default([]),
    category: z
      .string()
      .trim()
      .min(2, 'Category is required.')
      .max(80, 'Category cannot exceed 80 characters.')
      .default('SaaS'),
    industry: z
      .string()
      .trim()
      .max(100, 'Industry cannot exceed 100 characters.')
      .default(''),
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
    duration: z
      .string()
      .trim()
      .max(80, 'Duration cannot exceed 80 characters.')
      .default(''),
    year: z.coerce
      .number()
      .int('Year must be a whole number.')
      .min(2000, 'Year must be 2000 or later.')
      .max(2100, 'Year seems invalid.')
      .default(() => new Date().getFullYear()),
    myRole: z
      .string()
      .trim()
      .max(140, 'Role cannot exceed 140 characters.')
      .default(''),
    techStack: z
      .array(z.string().trim().min(1).max(60))
      .max(30)
      .default([]),
    tags: z
      .array(z.string().trim().min(1).max(60))
      .max(20)
      .default([]),
    coverImage: projectOptionalImageSchema.default({ url: '', publicId: '' }),
    gallery: z.array(imageAssetSchema).max(12).default([]),
    liveUrl: optionalUrlSchema,
    testimonial: projectTestimonialSchema.default({
      quote: '',
      authorName: '',
      authorRole: '',
    }),
    featured: z.boolean().default(false),
    status: z.enum(PROJECT_STATUSES).default('draft'),
    order: z.coerce.number().int().default(0),
    seo: seoSchema.default({ title: '', description: '' }),
  })
  .superRefine((data, ctx) => {
    // Safety rule: block publishing unless all core case study fields & cover image are filled
    if (data.status === 'published') {
      if (!data.title.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['title'],
          message: 'Title is required before publishing.',
        });
      }
      if (!data.slug.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['slug'],
          message: 'Slug is required before publishing.',
        });
      }
      if (!data.shortDescription.trim() || data.shortDescription.trim().length < 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['shortDescription'],
          message:
            'Short description (at least 10 characters) is required before publishing.',
        });
      }
      if (!data.problem.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['problem'],
          message: 'The Problem section is required before publishing.',
        });
      }
      if (!data.solution.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['solution'],
          message: 'The Solution section is required before publishing.',
        });
      }
      if (!data.result.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['result'],
          message: 'The Result section is required before publishing.',
        });
      }
      if (!data.coverImage?.url?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['coverImage'],
          message: 'A cover image is required before publishing.',
        });
      }
    }
  });

export const createProjectSchema = projectInputSchema;
export const updateProjectSchema = projectInputSchema;
export const projectResultSchema = projectMetricSchema;

export type ProjectInput = z.infer<typeof projectInputSchema>;
export type CreateProjectInput = ProjectInput;
export type UpdateProjectInput = ProjectInput;

export function getPublishMissingFieldErrors(data: {
  title?: string;
  slug?: string;
  shortDescription?: string;
  problem?: string;
  solution?: string;
  result?: string;
  coverImage?: { url?: string } | null;
}): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  if (!data.title?.trim()) {
    errors.title = ['Title is required before publishing.'];
  }
  if (!data.slug?.trim()) {
    errors.slug = ['Slug is required before publishing.'];
  }
  if (!data.shortDescription?.trim() || data.shortDescription.trim().length < 10) {
    errors.shortDescription = [
      'Short description (at least 10 characters) is required before publishing.',
    ];
  }
  if (!data.problem?.trim()) {
    errors.problem = ['The Problem section is required before publishing.'];
  }
  if (!data.solution?.trim()) {
    errors.solution = ['The Solution section is required before publishing.'];
  }
  if (!data.result?.trim()) {
    errors.result = ['The Result section is required before publishing.'];
  }
  if (!data.coverImage?.url?.trim()) {
    errors.coverImage = ['A cover image is required before publishing.'];
  }
  return errors;
}
