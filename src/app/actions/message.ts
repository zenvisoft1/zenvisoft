'use server';

import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import { sendNewMessageEmail } from '@/lib/email';
import {
  checkIpSubmissionRateLimit,
  computeDuplicateFingerprint,
  getRequestClientIp,
  isRecentDuplicateInMemory,
  markRecentSubmissionFingerprint,
  recordIpSubmission,
  verifyFormStartToken,
} from '@/lib/spam-guard';
import { publicMessageSubmissionSchema } from '@/lib/validations/message';
import { Message } from '@/models/Message';

export interface MessageFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface MessageSubmissionState {
  success: boolean;
  message: string;
  fieldErrors?: Partial<Record<keyof MessageFormValues, string[]>>;
  values?: MessageFormValues;
}

const SUCCESS_MESSAGE = 'Thank you! We will reply within 24 hours.';

export async function submitMessage(
  _prevState: MessageSubmissionState,
  formData: FormData
): Promise<MessageSubmissionState> {
  const honeypot = String(formData.get('website') ?? '').trim();

  // (a) Silent honeypot trap — pretend success and save nothing
  if (honeypot.length > 0) {
    return {
      success: true,
      message: SUCCESS_MESSAGE,
    };
  }

  const submittedValues: MessageFormValues = {
    name: String(formData.get('name') ?? ''),
    email: String(formData.get('email') ?? ''),
    subject: String(formData.get('subject') ?? ''),
    message: String(formData.get('message') ?? ''),
  };

  // (b) Signed form start time check (>= 3 seconds)
  const tokenCheck = verifyFormStartToken(formData.get('formStartToken'));
  if (!tokenCheck.ok) {
    return {
      success: false,
      message:
        tokenCheck.reason === 'too_fast'
          ? 'Please take a moment to review your message before sending.'
          : 'Your form session refreshed. Please click send once more.',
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

  const parsed = publicMessageSubmissionSchema.safeParse(submittedValues);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof MessageFormValues, string[]>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof MessageFormValues | undefined;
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
  const fingerprint = computeDuplicateFingerprint(data.email, data.message);
  if (isRecentDuplicateInMemory(fingerprint)) {
    return {
      success: false,
      message:
        'We already received this message a few moments ago. Our team will reply within 24 hours.',
      values: submittedValues,
    };
  }

  try {
    await connectDB();

    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    const duplicateInDb = await Message.exists({
      email: data.email,
      message: data.message,
      createdAt: { $gte: tenMinutesAgo },
    });

    if (duplicateInDb) {
      markRecentSubmissionFingerprint(fingerprint);
      return {
        success: false,
        message:
          'We already received this message a few moments ago. Our team will reply within 24 hours.',
        values: submittedValues,
      };
    }

    // 1. Save to MongoDB FIRST so a message is never lost
    const created = await Message.create({
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
      isRead: false,
      isArchived: false,
    });

    recordIpSubmission(clientIp);
    markRecentSubmissionFingerprint(fingerprint);

    // 2. Send Resend notification (non-blocking for visitor success)
    try {
      await sendNewMessageEmail({
        id: String(created._id),
        name: data.name,
        email: data.email,
        subject: data.subject,
        message: data.message,
      });
    } catch (emailErr) {
      console.error(
        '[Message Email Notification Error]: Failed to send notification.',
        emailErr instanceof Error ? emailErr.name : 'UnknownError'
      );
    }

    revalidatePath('/dashboard', 'layout');
    revalidatePath('/dashboard/messages');

    return {
      success: true,
      message: SUCCESS_MESSAGE,
    };
  } catch (error) {
    console.error(
      '[submitMessage Error]: Database save failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message:
        'Unable to send your message right now. Please try again or email inbox@zenvisoft.io.',
      values: submittedValues,
    };
  }
}

