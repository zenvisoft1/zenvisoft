import { z } from 'zod';
import { honeypotSchema } from './common';

export const createMessageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name.')
    .max(120, 'Name cannot exceed 120 characters.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.')
    .max(160, 'Email cannot exceed 160 characters.'),
  subject: z
    .string()
    .trim()
    .max(200, 'Subject cannot exceed 200 characters.')
    .default(''),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters.')
    .max(5000, 'Message cannot exceed 5,000 characters.'),
  isRead: z.boolean().default(false),
  isArchived: z.boolean().default(false),
  website: honeypotSchema,
});

export const updateMessageSchema = createMessageSchema
  .omit({ website: true })
  .partial();

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type UpdateMessageInput = z.infer<typeof updateMessageSchema>;

