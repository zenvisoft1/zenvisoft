import { z } from 'zod';
import { honeypotSchema } from './common';
import { sanitizeMultiLine, sanitizeSingleLine } from './quotation';

export const publicMessageSubmissionSchema = z.object({
  name: z.preprocess(
    sanitizeSingleLine,
    z
      .string()
      .min(2, 'Please enter your name.')
      .max(120, 'Name cannot exceed 120 characters.')
  ),
  email: z.preprocess(
    (v) => sanitizeSingleLine(v).toLowerCase(),
    z
      .string()
      .min(1, 'Please enter your email address.')
      .email('Please enter a valid email address.')
      .max(160, 'Email cannot exceed 160 characters.')
  ),
  subject: z.preprocess(
    sanitizeSingleLine,
    z
      .string()
      .min(2, 'Please enter a short subject.')
      .max(200, 'Subject cannot exceed 200 characters.')
  ),
  message: z.preprocess(
    sanitizeMultiLine,
    z
      .string()
      .min(10, 'Message must be at least 10 characters.')
      .max(2000, 'Message cannot exceed 2,000 characters.')
  ),
});

export const createMessageSchema = publicMessageSubmissionSchema.extend({
  isRead: z.boolean().default(false),
  isArchived: z.boolean().default(false),
  website: honeypotSchema,
});

export const updateMessageSchema = createMessageSchema
  .omit({ website: true })
  .partial();

export type PublicMessageSubmissionInput = z.infer<
  typeof publicMessageSubmissionSchema
>;
export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type UpdateMessageInput = z.infer<typeof updateMessageSchema>;
