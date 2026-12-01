import { z } from 'zod';

export const userRoleSchema = z.enum(['admin', 'editor']);

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter a name with at least 2 characters.')
    .max(120, 'Name cannot exceed 120 characters.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(160, 'Email cannot exceed 160 characters.'),
  passwordHash: z
    .string()
    .min(8, 'Password hash is required (minimum 8 characters).'),
  role: userRoleSchema.default('admin'),
  isActive: z.boolean().default(true),
  lastLoginAt: z.coerce.date().nullable().optional(),
});

export const updateUserSchema = createUserSchema.partial();

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

