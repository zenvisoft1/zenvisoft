import { z } from 'zod';
import { optionalImageAssetSchema } from './common';

export const teamDepartmentSchema = z.enum([
  'Leadership',
  'Development',
  'Design',
  'Marketing',
]);

export const avatarThemeSchema = z.enum(['lime', 'teal', 'sand', 'violet']);

function normalizeSocialUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^http:\/\//i.test(trimmed)) {
    return `https://${trimmed.slice(7)}`;
  }
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function createSocialUrlSchema(domains: readonly string[], label: string) {
  const primaryDomain = domains[0];
  return z.preprocess(
    normalizeSocialUrl,
    z
      .string()
      .trim()
      .refine(
        (val) => {
          if (val === '') return true;
          try {
            const parsed = new URL(val);
            if (parsed.protocol !== 'https:') return false;
            const host = parsed.hostname.toLowerCase();
            return domains.some(
              (domain) => host === domain || host.endsWith(`.${domain}`)
            );
          } catch {
            return false;
          }
        },
        `Please enter a valid https://${primaryDomain}/... ${label} URL (or leave empty).`
      )
      .default('')
  );
}

const optionalHttpsUrlSchema = z.preprocess(
  normalizeSocialUrl,
  z
    .string()
    .trim()
    .max(500, 'URL cannot exceed 500 characters.')
    .refine(
      (val) => {
        if (val === '') return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === 'https:' && Boolean(parsed.hostname);
        } catch {
          return false;
        }
      },
      'Please enter a valid https:// URL (or leave empty).'
    )
    .default('')
);

export const teamSocialsSchema = z.object({
  github: createSocialUrlSchema(['github.com'], 'GitHub'),
  linkedin: createSocialUrlSchema(['linkedin.com'], 'LinkedIn'),
  facebook: createSocialUrlSchema(['facebook.com', 'fb.com'], 'Facebook'),
});

export const portfolioHighlightSchema = z.object({
  company: z
    .string()
    .trim()
    .min(1, 'Company or project name is required.')
    .max(140, 'Company name cannot exceed 140 characters.'),
  summary: z
    .string()
    .trim()
    .max(400, 'Summary cannot exceed 400 characters.')
    .default(''),
  url: optionalHttpsUrlSchema,
});

export const experienceStatSchema = z.object({
  skill: z
    .string()
    .trim()
    .min(1, 'Skill name is required.')
    .max(80, 'Skill name cannot exceed 80 characters.'),
  years: z
    .string()
    .trim()
    .min(1, 'Experience duration is required.')
    .max(40, 'Duration cannot exceed 40 characters.'),
});

export const workExperienceSchema = z.object({
  role: z
    .string()
    .trim()
    .min(1, 'Role title is required.')
    .max(140, 'Role cannot exceed 140 characters.'),
  company: z
    .string()
    .trim()
    .min(1, 'Company name is required.')
    .max(140, 'Company cannot exceed 140 characters.'),
  period: z
    .string()
    .trim()
    .min(1, 'Time period is required.')
    .max(80, 'Period cannot exceed 80 characters.'),
  highlights: z
    .array(z.string().trim().min(1).max(400))
    .max(15)
    .default([]),
  technologies: z
    .array(z.string().trim().min(1).max(60))
    .max(30)
    .default([]),
});

export const projectHistorySchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Project title is required.')
    .max(160, 'Project title cannot exceed 160 characters.'),
  role: z.string().trim().max(120).default(''),
  period: z.string().trim().max(80).default(''),
  description: z
    .string()
    .trim()
    .max(1000, 'Description cannot exceed 1,000 characters.')
    .default(''),
  technologies: z
    .array(z.string().trim().min(1).max(60))
    .max(25)
    .default([]),
  url: optionalHttpsUrlSchema,
});

export const educationItemSchema = z.object({
  degree: z
    .string()
    .trim()
    .min(1, 'Degree or program is required.')
    .max(180, 'Degree cannot exceed 180 characters.'),
  institution: z
    .string()
    .trim()
    .min(1, 'Institution is required.')
    .max(180, 'Institution cannot exceed 180 characters.'),
  period: z.string().trim().max(80).default(''),
  description: z.string().trim().max(600).default(''),
});

export const skillGroupSchema = z.object({
  category: z
    .string()
    .trim()
    .min(1, 'Category name is required.')
    .max(100, 'Category cannot exceed 100 characters.'),
  items: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
});

export const TEAM_BIO_MAX_LENGTH = 400;
export const TEAM_FULL_BIO_MAX_LENGTH = 2500;

export const createTeamMemberSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(120, 'Full name cannot exceed 120 characters.'),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(140, 'Slug cannot exceed 140 characters.')
    .regex(
      /^[a-z0-9-]*$/,
      'Slug may only contain lowercase letters, numbers, and hyphens.'
    )
    .optional()
    .default(''),
  roleTitle: z
    .string()
    .trim()
    .min(2, 'Role title must be at least 2 characters.')
    .max(140, 'Role title cannot exceed 140 characters.'),
  department: teamDepartmentSchema.default('Development'),
  specialtyTag: z
    .string()
    .trim()
    .max(120, 'Specialty tag cannot exceed 120 characters.')
    .default(''),
  initials: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[A-Z0-9]{2,3}$/,
      'Initials must be 2 to 3 uppercase letters or digits.'
    ),
  avatarTheme: avatarThemeSchema.default('teal'),
  photo: optionalImageAssetSchema.default({ url: '', publicId: '' }),
  bio: z
    .string()
    .trim()
    .max(
      TEAM_BIO_MAX_LENGTH,
      `Bio cannot exceed ${TEAM_BIO_MAX_LENGTH} characters.`
    )
    .default(''),
  fullBio: z
    .string()
    .trim()
    .max(
      TEAM_FULL_BIO_MAX_LENGTH,
      `Detailed bio cannot exceed ${TEAM_FULL_BIO_MAX_LENGTH} characters.`
    )
    .default(''),
  location: z
    .string()
    .trim()
    .max(120, 'Location cannot exceed 120 characters.')
    .default(''),
  memberSince: z
    .string()
    .trim()
    .max(60, 'Member since cannot exceed 60 characters.')
    .default(''),
  isVerified: z.boolean().default(true),
  verifiedLabel: z
    .string()
    .trim()
    .max(120, 'Verified badge label cannot exceed 120 characters.')
    .default(''),
  isAvailable: z.boolean().default(true),
  availabilityText: z
    .string()
    .trim()
    .max(160, 'Availability text cannot exceed 160 characters.')
    .default(''),
  expertise: z
    .array(z.string().trim().min(1).max(60))
    .max(30)
    .default([]),
  portfolioHighlights: z.array(portfolioHighlightSchema).max(12).default([]),
  experienceStats: z.array(experienceStatSchema).max(24).default([]),
  workExperience: z.array(workExperienceSchema).max(20).default([]),
  projectHistory: z.array(projectHistorySchema).max(20).default([]),
  education: z.array(educationItemSchema).max(12).default([]),
  skills: z.array(skillGroupSchema).max(15).default([]),
  socials: teamSocialsSchema.default({
    github: '',
    linkedin: '',
    facebook: '',
  }),
  order: z.coerce
    .number()
    .int('Display order must be a whole number.')
    .min(0, 'Display order cannot be negative.')
    .default(0),
  isVisible: z.boolean().default(true),
});

export const updateTeamMemberSchema = createTeamMemberSchema.partial();

export type CreateTeamMemberInput = z.infer<typeof createTeamMemberSchema>;
export type UpdateTeamMemberInput = z.infer<typeof updateTeamMemberSchema>;
