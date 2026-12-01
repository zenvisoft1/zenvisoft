import { z } from 'zod';
import { optionalImageAssetSchema, optionalUrlSchema } from './common';

export const teamDepartmentSchema = z.enum([
  'Leadership',
  'Development',
  'Design',
  'Marketing',
]);

export const avatarThemeSchema = z.enum(['lime', 'teal', 'sand', 'violet']);

export const teamSocialsSchema = z.object({
  github: optionalUrlSchema,
  linkedin: optionalUrlSchema,
  facebook: optionalUrlSchema,
});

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
    .min(2, 'Initials must be 2 to 3 characters.')
    .max(3, 'Initials must be 2 to 3 characters.'),
  avatarTheme: avatarThemeSchema.default('teal'),
  photo: optionalImageAssetSchema.default({ url: '', publicId: '' }),
  bio: z
    .string()
    .trim()
    .max(1000, 'Bio cannot exceed 1,000 characters.')
    .default(''),
  socials: teamSocialsSchema.default({
    github: '',
    linkedin: '',
    facebook: '',
  }),
  order: z.coerce.number().int().default(0),
  isVisible: z.boolean().default(true),
});

export const updateTeamMemberSchema = createTeamMemberSchema.partial();

export type CreateTeamMemberInput = z.infer<typeof createTeamMemberSchema>;
export type UpdateTeamMemberInput = z.infer<typeof updateTeamMemberSchema>;

