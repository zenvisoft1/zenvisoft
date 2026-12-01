'use server';

import { revalidatePath } from 'next/cache';
import { Resend } from 'resend';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { Contact } from '@/models/Contact';

export interface ContactFormValues {
  fullName: string;
  email: string;
  company: string;
  phone: string;
  service: string;
  budget: string;
  timeline: string;
  details: string;
}

export interface ContactActionResult {
  success: boolean;
  message: string;
  errors?: Partial<Record<keyof ContactFormValues, string[]>>;
  values?: ContactFormValues;
}

const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name')
    .max(120, 'Please enter your full name'),
  email: z
    .string()
    .trim()
    .min(1, 'Please enter a valid email address')
    .email('Please enter a valid email address')
    .max(160, 'Please enter a valid email address'),
  company: z.string().trim().max(140, 'Company name is too long').optional(),
  phone: z.string().trim().max(50, 'Phone number is too long').optional(),
  service: z
    .string()
    .trim()
    .min(1, 'Please select a service')
    .max(160, 'Please select a service'),
  budget: z.string().trim().max(80).optional(),
  timeline: z.string().trim().max(80).optional(),
  details: z
    .string()
    .trim()
    .min(20, 'Please share a few more details (at least 20 characters)')
    .max(5000, 'Requirements cannot exceed 5,000 characters'),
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
  const honeypot = String(formData.get('website') ?? '').trim();

  const submittedValues: ContactFormValues = {
    fullName: String(formData.get('fullName') ?? formData.get('name') ?? ''),
    email: String(formData.get('email') ?? ''),
    company: String(formData.get('company') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    service: String(formData.get('service') ?? ''),
    budget: String(formData.get('budget') ?? ''),
    timeline: String(formData.get('timeline') ?? ''),
    details: String(formData.get('details') ?? formData.get('message') ?? ''),
  };

  try {
    // 1. Silent honeypot trap for spam bots
    if (honeypot.length > 0) {
      return {
        success: true,
        message:
          "Thank you! We've received your inquiry and will respond within 24 hours.",
      };
    }

    // 2. Validate with Zod
    const parsed = contactSchema.safeParse({
      ...submittedValues,
      website: honeypot,
    });

    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof ContactFormValues, string[]>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ContactFormValues | undefined;
        if (key && key in submittedValues) {
          if (!fieldErrors[key]) fieldErrors[key] = [];
          fieldErrors[key]!.push(issue.message);
        }
      }
      const firstError =
        parsed.error.issues[0]?.message ||
        'Please review the highlighted fields and try again.';

      return {
        success: false,
        message: firstError,
        errors: fieldErrors,
        values: submittedValues,
      };
    }

    const { fullName, email, company, phone, service, budget, timeline, details } =
      parsed.data;

    // 3. Save to MongoDB
    await connectDB();
    await Contact.create({
      name: fullName,
      email,
      company: company || undefined,
      phone: phone || undefined,
      service,
      budget: budget || undefined,
      timeline: timeline || undefined,
      message: details,
    });

    // 4. Send notification email via Resend
    const resendApiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL || 'zenvisoft3@gmail.com';
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || 'Zenvisoft <onboarding@resend.dev>';

    if (resendApiKey && resendApiKey !== 'your_resend_api_key') {
      try {
        const resend = new Resend(resendApiKey);
        const { error: resendError } = await resend.emails.send({
          from: fromEmail,
          to: [toEmail],
          replyTo: email,
          subject: `New inquiry from ${fullName}${company ? ` (${company})` : ''} — ${service}`,
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #18181b;">
              <h2 style="color: #01163B; margin-bottom: 16px;">New inquiry — Zenvisoft</h2>
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                <tr><td style="padding: 8px 0; font-weight: 600; width: 140px;">Full Name:</td><td>${escapeHtml(fullName)}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: 600;">Work Email:</td><td>${escapeHtml(email)}</td></tr>
                ${company ? `<tr><td style="padding: 8px 0; font-weight: 600;">Company:</td><td>${escapeHtml(company)}</td></tr>` : ''}
                ${phone ? `<tr><td style="padding: 8px 0; font-weight: 600;">Phone / WhatsApp:</td><td>${escapeHtml(phone)}</td></tr>` : ''}
                <tr><td style="padding: 8px 0; font-weight: 600;">Service:</td><td>${escapeHtml(service)}</td></tr>
                ${budget ? `<tr><td style="padding: 8px 0; font-weight: 600;">Investment Range:</td><td>${escapeHtml(budget)}</td></tr>` : ''}
                ${timeline ? `<tr><td style="padding: 8px 0; font-weight: 600;">Timeline:</td><td>${escapeHtml(timeline)}</td></tr>` : ''}
              </table>
              <div style="background: #f4f4f5; padding: 16px; border-radius: 12px; white-space: pre-wrap;">${escapeHtml(details)}</div>
            </div>
          `,
        });

        if (resendError) {
          console.error('[Resend API Error]:', resendError);
        }
      } catch (emailError) {
        console.error('[Resend Email Error]:', emailError);
      }
    }

    revalidatePath('/dashboard');
    revalidatePath('/dashboard/messages');

    return {
      success: true,
      message:
        "Thank you! We've received your inquiry and our team will respond within 24 hours.",
    };
  } catch (error) {
    console.error('[Contact Action Error]:', error);
    return {
      success: false,
      message:
        'Something went wrong while submitting your inquiry. Please try again or email hello@zenvisoft.com.',
      values: submittedValues,
    };
  }
}
