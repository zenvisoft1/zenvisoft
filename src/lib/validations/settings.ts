import { z } from 'zod';
import { optionalImageAssetSchema } from './common';

export const SHORT_DESCRIPTION_MAX = 300;
export const META_TITLE_MAX = 60;
export const META_DESCRIPTION_MAX = 160;
export const ANNOUNCEMENT_TEXT_MAX = 140;

function createHostCheckedSocialSchema(
  allowedDomains: readonly string[],
  label: string
) {
  return z
    .string()
    .trim()
    .refine(
      (val) => {
        if (val === '') return true;
        try {
          const parsed = new URL(val);
          if (parsed.protocol !== 'https:') return false;
          const host = parsed.hostname.toLowerCase();
          return allowedDomains.some(
            (domain) => host === domain || host.endsWith(`.${domain}`)
          );
        } catch {
          return false;
        }
      },
      `Enter a valid https://${allowedDomains[0]}/... ${label} URL (or leave empty).`
    )
    .default('');
}

const optionalStatIntegerSchema = z.preprocess(
  (val) => {
    if (val === '' || val === null || val === undefined) return null;
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed) return null;
      return Number(trimmed);
    }
    return val;
  },
  z
    .number({ message: 'Must be a valid whole number.' })
    .int('Must be a whole number.')
    .min(0, 'Cannot be negative.')
    .max(1_000_000, 'Value is too large.')
    .nullable()
    .default(null)
);

export const siteSocialsSchema = z.object({
  linkedin: createHostCheckedSocialSchema(['linkedin.com'], 'LinkedIn'),
  github: createHostCheckedSocialSchema(['github.com'], 'GitHub'),
  facebook: createHostCheckedSocialSchema(['facebook.com'], 'Facebook'),
  instagram: createHostCheckedSocialSchema(['instagram.com'], 'Instagram'),
  x: createHostCheckedSocialSchema(['x.com', 'twitter.com'], 'X / Twitter'),
  youtube: createHostCheckedSocialSchema(
    ['youtube.com', 'youtu.be'],
    'YouTube'
  ),
  upwork: createHostCheckedSocialSchema(['upwork.com'], 'Upwork'),
  fiverr: createHostCheckedSocialSchema(['fiverr.com'], 'Fiverr'),
});

export const siteStatsSchema = z.object({
  clientsSatisfied: optionalStatIntegerSchema,
  projectsDelivered: optionalStatIntegerSchema,
  yearsOfExperience: optionalStatIntegerSchema,
  countriesServed: optionalStatIntegerSchema,
  showStats: z.boolean().default(false),
});

export const announcementLinkSchema = z
  .string()
  .trim()
  .max(300, 'Announcement link cannot exceed 300 characters.')
  .refine(
    (val) => {
      if (val === '') return true;
      if (val.startsWith('/')) {
        return !val.startsWith('//') && !val.includes('\\');
      }
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    'Enter an internal path starting with "/" (e.g. /contact) or an https:// URL.'
  )
  .default('');

export const siteSettingsSchema = z.object({
  // a) Company
  companyName: z
    .string()
    .trim()
    .min(2, 'Company name must be at least 2 characters.')
    .max(120, 'Company name cannot exceed 120 characters.')
    .default('Zenvisoft'),
  tagline: z
    .string()
    .trim()
    .max(160, 'Tagline cannot exceed 160 characters.')
    .default('Software Company'),
  shortDescription: z
    .string()
    .trim()
    .max(
      SHORT_DESCRIPTION_MAX,
      `Short description cannot exceed ${SHORT_DESCRIPTION_MAX} characters.`
    )
    .default(''),
  logo: optionalImageAssetSchema.default({ url: '', publicId: '' }),
  favicon: optionalImageAssetSchema.default({ url: '', publicId: '' }),

  // b) Contact
  email: z
    .string()
    .trim()
    .max(160, 'Email cannot exceed 160 characters.')
    .refine(
      (val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      'Please enter a valid email address or leave empty.'
    )
    .default(''),
  whatsappNumber: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^\d{8,15}$/.test(val),
      'WhatsApp number must be 8 to 15 digits with country code and no "+" (e.g. 8801XXXXXXXXX).'
    )
    .default(''),
  phoneDisplay: z
    .string()
    .trim()
    .max(60, 'Display phone cannot exceed 60 characters.')
    .default(''),
  address: z
    .string()
    .trim()
    .max(240, 'Address cannot exceed 240 characters.')
    .default(''),
  city: z
    .string()
    .trim()
    .max(100, 'City cannot exceed 100 characters.')
    .default(''),
  country: z
    .string()
    .trim()
    .max(100, 'Country cannot exceed 100 characters.')
    .default(''),
  businessHours: z
    .string()
    .trim()
    .max(140, 'Business hours cannot exceed 140 characters.')
    .default(''),
  timezoneNote: z
    .string()
    .trim()
    .max(180, 'Timezone note cannot exceed 180 characters.')
    .default('We work across US, UK, EU & Middle East time zones.'),

  // c) Socials
  socials: siteSocialsSchema.default({
    linkedin: '',
    github: '',
    facebook: '',
    instagram: '',
    x: '',
    youtube: '',
    upwork: '',
    fiverr: '',
  }),

  // d) Stats
  stats: siteStatsSchema.default({
    clientsSatisfied: null,
    projectsDelivered: null,
    yearsOfExperience: null,
    countriesServed: null,
    showStats: false,
  }),

  // e) SEO Defaults
  defaultMetaTitle: z
    .string()
    .trim()
    .max(
      META_TITLE_MAX,
      `Default meta title cannot exceed ${META_TITLE_MAX} characters.`
    )
    .default(''),
  defaultMetaDescription: z
    .string()
    .trim()
    .max(
      META_DESCRIPTION_MAX,
      `Default meta description cannot exceed ${META_DESCRIPTION_MAX} characters.`
    )
    .default(''),
  ogImage: optionalImageAssetSchema.default({ url: '', publicId: '' }),

  // f) Footer
  footerText: z
    .string()
    .trim()
    .max(240, 'Footer text cannot exceed 240 characters.')
    .default(''),

  // g) Announcement Bar
  announcementEnabled: z.boolean().default(false),
  announcementText: z
    .string()
    .trim()
    .max(
      ANNOUNCEMENT_TEXT_MAX,
      `Announcement text cannot exceed ${ANNOUNCEMENT_TEXT_MAX} characters.`
    )
    .default(''),
  announcementLink: announcementLinkSchema,
});

export const createSiteSettingsSchema = siteSettingsSchema;
export const updateSiteSettingsSchema = siteSettingsSchema.partial();

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
export type CreateSiteSettingsInput = SiteSettingsInput;
export type UpdateSiteSettingsInput = z.infer<typeof updateSiteSettingsSchema>;

