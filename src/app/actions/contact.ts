'use server';

import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import { sendNewQuotationEmail } from '@/lib/email';
import {
  checkIpSubmissionRateLimit,
  computeDuplicateFingerprint,
  getRequestClientIp,
  isRecentDuplicateInMemory,
  markRecentSubmissionFingerprint,
  recordIpSubmission,
  verifyFormStartToken,
} from '@/lib/spam-guard';
import { publicQuotationSubmissionSchema } from '@/lib/validations/quotation';
import { Quotation } from '@/models/Quotation';

export interface QuotationFormValues {
  fullName: string;
  email: string;
  company: string;
  phone: string;
  service: string;
  budget: string;
  timeline: string;
  preferredContact: string;
  referenceLink: string;
  timezone: string;
  details: string;
}

export interface QuotationSubmissionState {
  success: boolean;
  message: string;
  fieldErrors?: Partial<Record<keyof QuotationFormValues, string[]>>;
  values?: QuotationFormValues;
}

// Backwards-compatible type alias
export type ContactActionResult = QuotationSubmissionState;

const SUCCESS_MESSAGE = 'Thank you! We will reply within 24 hours.';

export async function submitQuotation(
  _prevState: QuotationSubmissionState,
  formData: FormData
): Promise<QuotationSubmissionState> {
  const honeypot = String(formData.get('website') ?? '').trim();

  // (a) Silent honeypot trap — pretend success and save nothing
  if (honeypot.length > 0) {
    return {
      success: true,
      message: SUCCESS_MESSAGE,
    };
  }

  const submittedValues: QuotationFormValues = {
    fullName: String(formData.get('fullName') ?? ''),
    email: String(formData.get('email') ?? ''),
    company: String(formData.get('company') ?? ''),
    phone: String(formData.get('phone') ?? ''),
    service: String(formData.get('service') ?? ''),
    budget: String(formData.get('budget') ?? ''),
    timeline: String(formData.get('timeline') ?? ''),
    preferredContact: String(formData.get('preferredContact') ?? 'Email'),
    referenceLink: String(formData.get('referenceLink') ?? ''),
    timezone: String(formData.get('timezone') ?? ''),
    details: String(formData.get('details') ?? ''),
  };

  // (b) Signed form start time check (>= 3 seconds)
  const tokenCheck = verifyFormStartToken(formData.get('formStartToken'));
  if (!tokenCheck.ok) {
    return {
      success: false,
      message:
        tokenCheck.reason === 'too_fast'
          ? 'Please take a moment to review your details before submitting.'
          : 'Your form session refreshed. Please click submit once more.',
      values: submittedValues,
    };
  }

  // (c) Per-IP rate limit (3 per 10m and 10 per day; IP is never stored in DB)
  const clientIp = await getRequestClientIp();
  const rateCheck = checkIpSubmissionRateLimit(clientIp);
  if (!rateCheck.allowed) {
    return {
      success: false,
      message:
        rateCheck.message ||
        'Too many requests. Please wait a few minutes and try again.',
      values: submittedValues,
    };
  }

  // Validate and strip control characters with Zod
  const parsed = publicQuotationSubmissionSchema.safeParse(submittedValues);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof QuotationFormValues, string[]>> =
      {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof QuotationFormValues | undefined;
      if (key && key in submittedValues) {
        if (!fieldErrors[key]) fieldErrors[key] = [];
        fieldErrors[key]!.push(issue.message);
      }
    }

    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ||
        'Please review the highlighted fields and try again.',
      fieldErrors,
      values: submittedValues,
    };
  }

  const data = parsed.data;

  // (d) 10-minute duplicate check (in-memory + DB)
  const fingerprint = computeDuplicateFingerprint(data.email, data.details);
  if (isRecentDuplicateInMemory(fingerprint)) {
    return {
      success: false,
      message:
        'We already received this request a few moments ago. Our team will reply within 24 hours.',
      values: submittedValues,
    };
  }

  try {
    await connectDB();

    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const duplicateInDb = await Quotation.exists({
      email: data.email,
      details: data.details,
      createdAt: { $gte: tenMinutesAgo },
    });

    if (duplicateInDb) {
      markRecentSubmissionFingerprint(fingerprint);
      return {
        success: false,
        message:
          'We already received this request a few moments ago. Our team will reply within 24 hours.',
        values: submittedValues,
      };
    }

    // 1. Save to MongoDB FIRST so a lead is never lost
    const created = await Quotation.create({
      fullName: data.fullName,
      email: data.email,
      company: data.company || '',
      phone: data.phone || '',
      service: data.service,
      budget: data.budget || '',
      timeline: data.timeline || '',
      preferredContact: data.preferredContact,
      referenceLink: data.referenceLink || '',
      timezone: data.timezone || '',
      details: data.details,
      status: 'new',
      source: 'contact-form',
      isArchived: false,
      isRead: false,
      statusUpdatedAt: new Date(),
    });

    recordIpSubmission(clientIp);
    markRecentSubmissionFingerprint(fingerprint);

    // 2. Send Resend email notification (non-blocking for visitor success)
    try {
      await sendNewQuotationEmail({
        id: String(created._id),
        fullName: data.fullName,
        email: data.email,
        company: data.company,
        phone: data.phone,
        service: data.service,
        budget: data.budget,
        timeline: data.timeline,
        preferredContact: data.preferredContact,
        referenceLink: data.referenceLink,
        timezone: data.timezone,
        details: data.details,
      });
    } catch (emailErr) {
      console.error(
        '[Quotation Email Notification Error]: Failed to send notification.',
        emailErr instanceof Error ? emailErr.name : 'UnknownError'
      );
    }

    revalidatePath('/dashboard', 'layout');
    revalidatePath('/dashboard/quotations');

    return {
      success: true,
      message: SUCCESS_MESSAGE,
    };
  } catch (error) {
    console.error(
      '[submitQuotation Error]: Database save failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message:
        'Unable to submit your request right now. Please try again or email inbox@zenvisoft.io.',
      values: submittedValues,
    };
  }
}

export const submitContactAction = submitQuotation;
