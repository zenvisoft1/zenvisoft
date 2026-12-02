import { z } from 'zod';
import { optionalImageAssetSchema } from './common';

export const teamDepartmentSchema = z.enum([
  'Leadership',
  'Development',
  'Design',
  'Marketing',
]);

export const avatarThemeSchema = z.enum(['lime', 'teal', 'sand', 'violet']);

function createSocialUrlSchema(domain: string, label: string) {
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
          return host === domain || host.endsWith(`.${domain}`);
        } catch {
          return false;
        }
      },
      `Please enter a valid https://${domain}/... ${label} URL (or leave empty).`
    )
    .default('');
}

export const teamSocialsSchema = z.object({
  github: createSocialUrlSchema('github.com', 'GitHub'),
  linkedin: createSocialUrlSchema('linkedin.com', 'LinkedIn'),
  facebook: createSocialUrlSchema('facebook.com', 'Facebook'),
});

export const TEAM_BIO_MAX_LENGTH = 400;

export const createTeamMemberSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(120, 'Full name cannot exceed 120 characters.'),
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

