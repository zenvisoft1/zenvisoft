import { z } from 'zod';
import { optionalUrlSchema } from './common';

export const siteSocialsSchema = z.object({
  linkedin: optionalUrlSchema,
  github: optionalUrlSchema,
  facebook: optionalUrlSchema,
  instagram: optionalUrlSchema,
  x: optionalUrlSchema,
});

export const siteStatsSchema = z.object({
  clientsSatisfied: z.string().trim().max(40).default('30+'),
  projectsDelivered: z.string().trim().max(40).default('40+'),
  yearsOfExperience: z.string().trim().max(40).default('5+'),
  countriesServed: z.string().trim().max(40).default('10+'),
});

export const createSiteSettingsSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, 'Company name is required.')
    .max(120, 'Company name cannot exceed 120 characters.')
    .default('Zenvisoft'),
  tagline: z
    .string()
    .trim()
    .max(240, 'Tagline cannot exceed 240 characters.')
    .default(
      'Ship production-grade SaaS and AI products in weeks, not quarters.'
    ),
  email: z
    .string()
    .trim()
    .email('Please enter a valid company email address.')
    .default('inbox@zenvisoft.io '),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\d*$/, 'WhatsApp number must contain digits only (country code + number).')
    .max(30)
    .default('8801571320243'),
  address: z.string().trim().max(300).default(''),
  socials: siteSocialsSchema.default({
    linkedin: '',
    github: '',
    facebook: '',
    instagram: '',
    x: '',
  }),
  stats: siteStatsSchema.default({
    clientsSatisfied: '30+',
    projectsDelivered: '40+',
    yearsOfExperience: '5+',
    countriesServed: '10+',
  }),
});

export const updateSiteSettingsSchema = createSiteSettingsSchema.partial();

export type CreateSiteSettingsInput = z.infer<typeof createSiteSettingsSchema>;
export type UpdateSiteSettingsInput = z.infer<typeof updateSiteSettingsSchema>;

