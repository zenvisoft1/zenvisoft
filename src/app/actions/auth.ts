'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import {
  createSession,
  destroySession,
  verifyPassword,
} from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';

export interface LoginActionState {
  success: boolean;
  message: string;
}

const GENERIC_AUTH_ERROR = 'Invalid email or password';
const RATE_LIMIT_ERROR =
  'Too many failed sign-in attempts. Please wait 15 minutes and try again.';

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

// Precomputed cost-12 bcrypt hash used to equalize response timing when an email is not found
const DUMMY_PASSWORD_HASH =
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYIeWEHaSuu';

/**
 * In-memory brute-force rate limiter keyed by email + client IP.
 * NOTE: For multi-instance / serverless production deployments, replace this Map
 * with a shared Redis store (e.g., Upstash Ratelimit) so counters persist across workers.
 */
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(256),
  from: z.string().optional(),
});

async function getClientIp(): Promise<string> {
  const headerStore = await headers();
  const forwarded = headerStore.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return headerStore.get('x-real-ip')?.trim() || 'unknown';
}

function getRateLimitState(key: string): { blocked: boolean } {
  const now = Date.now();
  const record = loginAttempts.get(key);
  if (!record) return { blocked: false };

  if (record.resetAt <= now) {
    loginAttempts.delete(key);
    return { blocked: false };
  }

  return { blocked: record.count >= MAX_ATTEMPTS };
}

function recordFailedAttempt(key: string): void {
  const now = Date.now();
  const existing = loginAttempts.get(key);

  if (!existing || existing.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }

  existing.count += 1;
}

function sanitizeRedirectTarget(rawFrom?: string): string {
  if (!rawFrom) return '/dashboard';
  const trimmed = rawFrom.trim();
  const isDashboardPath =
    trimmed === '/dashboard' ||
    trimmed.startsWith('/dashboard/') ||
    trimmed.startsWith('/dashboard?');

  if (
    isDashboardPath &&
    !trimmed.startsWith('//') &&
    !trimmed.includes('\\')
  ) {
    return trimmed;
  }
  return '/dashboard';
}

export async function loginAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const rawEmail = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase();
  const rawPassword = String(formData.get('password') ?? '');
  const rawFrom = String(formData.get('from') ?? '');

  const ip = await getClientIp();
  const rateKey = `${rawEmail || 'anonymous'}:${ip}`;

  if (getRateLimitState(rateKey).blocked) {
    return {
      success: false,
      message: RATE_LIMIT_ERROR,
    };
  }

  const parsed = loginSchema.safeParse({
    email: rawEmail,
    password: rawPassword,
    from: rawFrom,
  });

  if (!parsed.success) {
    recordFailedAttempt(rateKey);
    return {
      success: false,
      message: GENERIC_AUTH_ERROR,
    };
  }

  let redirectPath = '/dashboard';

  try {
    await connectDB();

    const user = await User.findOne({ email: parsed.data.email }).select(
      '+passwordHash'
    );

    if (!user || !user.isActive) {
      await verifyPassword(parsed.data.password, DUMMY_PASSWORD_HASH);
      recordFailedAttempt(rateKey);
      return {
        success: false,
        message: GENERIC_AUTH_ERROR,
      };
    }

    const isPasswordValid = await verifyPassword(
      parsed.data.password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      recordFailedAttempt(rateKey);
      return {
        success: false,
        message: GENERIC_AUTH_ERROR,
      };
    }

    loginAttempts.delete(rateKey);

    await User.findByIdAndUpdate(user._id, {
      $set: { lastLoginAt: new Date() },
    });

    await createSession(String(user._id), user.role);
    redirectPath = sanitizeRedirectTarget(parsed.data.from);
  } catch (error) {
    console.error('[Auth Error]: Sign-in processing failed.', error instanceof Error ? error.name : 'UnknownError');
    return {
      success: false,
      message: 'Unable to complete sign-in right now. Please try again.',
    };
  }

  redirect(redirectPath);
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect('/login');
}
