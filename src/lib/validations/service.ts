import { z } from 'zod';
import {
  optionalImageAssetSchema,
  seoSchema,
} from './common';

export const serviceHeroSchema = z.object({
  title: z
    .string()
    .trim()
    .max(180, 'Hero title cannot exceed 180 characters.')
    .default(''),
  subtitle: z
    .string()
    .trim()
    .max(500, 'Hero subtitle cannot exceed 500 characters.')
    .default(''),
  image: optionalImageAssetSchema.default({ url: '', publicId: '' }),
  ctaLabel: z
    .string()
    .trim()
    .max(60, 'CTA label cannot exceed 60 characters.')
    .default('Book a Free Call'),
  clientsSatisfiedText: z
    .string()
    .trim()
    .max(120, 'Clients satisfied text cannot exceed 120 characters.')
    .default('Trusted by global startups'),
});

export const serviceOfferingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Offering title is required.')
    .max(120, 'Offering title cannot exceed 120 characters.'),
  description: z
    .string()
    .trim()
    .min(10, 'Offering description should be at least 10 characters.')
    .max(600, 'Offering description cannot exceed 600 characters.'),
  image: optionalImageAssetSchema.default({ url: '', publicId: '' }),
});

export const serviceProcessStepSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Step title is required.')
    .max(120, 'Step title cannot exceed 120 characters.'),
  description: z
    .string()
    .trim()
    .min(5, 'Step description is required.')
    .max(500, 'Step description cannot exceed 500 characters.'),
});

export const serviceProcessSchema = z.object({
  heading: z
    .string()
    .trim()
    .max(160, 'Process heading cannot exceed 160 characters.')
    .default('Our engineering process'),
  description: z
    .string()
    .trim()
    .max(600, 'Process description cannot exceed 600 characters.')
    .default(''),
  steps: z.array(serviceProcessStepSchema).default([]),
});

export const serviceWhyChooseItemSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Accordion title is required.')
    .max(140, 'Accordion title cannot exceed 140 characters.'),
  description: z
    .string()
    .trim()
    .min(5, 'Accordion description is required.')
    .max(800, 'Accordion description cannot exceed 800 characters.'),
});

export const serviceWhyChooseSchema = z.object({
  heading: z
    .string()
    .trim()
    .max(160, 'Heading cannot exceed 160 characters.')
    .default('Why partner with Zenvisoft?'),
  items: z.array(serviceWhyChooseItemSchema).default([]),
});

export const serviceToolItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Tool name is required.')
    .max(80, 'Tool name cannot exceed 80 characters.'),
  logo: optionalImageAssetSchema.default({ url: '', publicId: '' }),
});

export const serviceToolsSchema = z.object({
  heading: z
    .string()
    .trim()
    .max(160, 'Tools heading cannot exceed 160 characters.')
    .default('Technologies & tools we use'),
  items: z.array(serviceToolItemSchema).default([]),
});

export const serviceCtaSchema = z.object({
  title: z
    .string()
    .trim()
    .max(160, 'CTA title cannot exceed 160 characters.')
    .default('Ready to build something remarkable?'),
  subtitle: z
    .string()
    .trim()
    .max(400, 'CTA subtitle cannot exceed 400 characters.')
    .default('Let our senior engineers turn your requirements into reality.'),
  buttonLabel: z
    .string()
    .trim()
    .max(60, 'Button label cannot exceed 60 characters.')
    .default('Book a Free Call'),
});

export const createServiceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Service title must be at least 2 characters.')
    .max(160, 'Service title cannot exceed 160 characters.'),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, and hyphens.')
    .max(180)
    .optional(),
  shortDescription: z
    .string()
    .trim()
    .min(10, 'Short description must be at least 10 characters.')
    .max(500, 'Short description cannot exceed 500 characters.'),
  icon: z.string().trim().min(1, 'Icon name is required.').default('Layers'),
  cardImage: optionalImageAssetSchema.default({ url: '', publicId: '' }),
  hero: serviceHeroSchema.default({
    title: '',
    subtitle: '',
    image: { url: '', publicId: '' },
    ctaLabel: 'Book a Free Call',
    clientsSatisfiedText: 'Trusted by global startups',
  }),
  offerings: z.array(serviceOfferingSchema).default([]),
  process: serviceProcessSchema.default({
    heading: 'Our engineering process',
    description: '',
    steps: [],
  }),
  whyChoose: serviceWhyChooseSchema.default({
    heading: 'Why partner with Zenvisoft?',
    items: [],
  }),
  tools: serviceToolsSchema.default({
    heading: 'Technologies & tools we use',
    items: [],
  }),
  cta: serviceCtaSchema.default({
    title: 'Ready to build something remarkable?',
    subtitle: 'Let our senior engineers turn your requirements into reality.',
    buttonLabel: 'Book a Free Call',
  }),
  seo: seoSchema.default({ title: '', description: '' }),
  order: z.coerce.number().int().default(0),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export const updateServiceSchema = createServiceSchema.partial();

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;

