'use server';

import { revalidatePath } from 'next/cache';
import { Resend } from 'resend';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { Contact } from '@/models/Contact';

export interface ContactActionResult {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(120, 'Name is too long.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email is too long.'),
  service: z
    .string()
    .trim()
    .min(2, 'Please select a service.')
    .max(120, 'Service name is too long.'),
  phone: z.string().trim().max(40, 'Phone number is too long.').optional(),
  budget: z.string().trim().max(60, 'Budget value is too long.').optional(),
  message: z
    .string()
    .trim()
    .min(10, 'Please share a few more project details (at least 10 characters).')
    .max(5000, 'Message is too long.'),
  website: z.string().max(0).optional(), // Hidden honeypot field
});

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function submitContactAction(
  _prevState: ContactActionResult,
  formData: FormData
): Promise<ContactActionResult> {
  try {
    // 1. Check hidden honeypot trap first
    const honeypot = String(formData.get('website') ?? '').trim();
    if (honeypot.length > 0) {
      return {
        success: true,
        message:
          "Thank you! We've received your project details and will reply within 24 hours.",
      };
    }

    // 2. Validate inputs with Zod
    const rawData = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      service: String(formData.get('service') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      budget: String(formData.get('budget') ?? ''),
      message: String(formData.get('message') ?? ''),
      website: honeypot,
    };

    const parsed = contactSchema.safeParse(rawData);

    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!fieldErrors[key]) fieldErrors[key] = [];
        fieldErrors[key].push(issue.message);
      }
      const firstError =
        parsed.error.issues[0]?.message || 'Please check the form fields and try again.';

      return {
        success: false,
        message: firstError,
        errors: fieldErrors,
      };
    }

    const { name, email, service, phone, budget, message } = parsed.data;

    // 3. Save inquiry to MongoDB
    await connectDB();
    await Contact.create({
      name,
      email,
      service,
      phone: phone || undefined,
      budget: budget || undefined,
      message,
    });

    // 4. Send notification email via Resend (if RESEND_API_KEY is configured)
    const resendApiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || 'nxshipon@gmail.com';
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || 'Zenvisoft <onboarding@resend.dev>';

    if (resendApiKey && resendApiKey !== 'your_resend_api_key') {
      try {
        const resend = new Resend(resendApiKey);
        await resend.emails.send({
          from: fromEmail,
          to: [toEmail],
          replyTo: email,
          subject: `New Project Inquiry from ${name} — ${service}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #18181b;">
              <h2 style="color: #01163B; margin-bottom: 16px;">New Project Inquiry — Zenvisoft</h2>
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                <tr><td style="padding: 8px 0; font-weight: 600; width: 130px;">Name:</td><td>${escapeHtml(name)}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: 600;">Email:</td><td>${escapeHtml(email)}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: 600;">Service:</td><td>${escapeHtml(service)}</td></tr>
                ${phone ? `<tr><td style="padding: 8px 0; font-weight: 600;">Phone:</td><td>${escapeHtml(phone)}</td></tr>` : ''}
                ${budget ? `<tr><td style="padding: 8px 0; font-weight: 600;">Budget:</td><td>${escapeHtml(budget)}</td></tr>` : ''}
              </table>
              <div style="background: #f4f4f5; padding: 16px; border-radius: 12px; white-space: pre-wrap;">${escapeHtml(message)}</div>
            </div>
          `,
        });
      } catch (emailError) {
        console.error('[Resend Email Error]:', emailError);
      }
    }

    revalidatePath('/admin');
    revalidatePath('/admin/messages');

    return {
      success: true,
      message:
        "Thank you! Your project details have been received. We'll reply within 24 hours.",
    };
  } catch (error) {
    console.error('[Contact Action Error]:', error);
    return {
      success: false,
      message:
        'Something went wrong while submitting your message. Please try again or email hello@zenvisoft.com.',
    };
  }
}

