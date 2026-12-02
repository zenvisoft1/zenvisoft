import crypto from 'node:crypto';
import { headers } from 'next/headers';

const MIN_SUBMIT_ELAPSED_MS = 3 * 1000; // 3 seconds minimum fill time
const MAX_TOKEN_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours max age

const SHORT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const SHORT_WINDOW_MAX = 3; // max 3 submissions per 10 minutes per IP

const DAY_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const DAY_WINDOW_MAX = 10; // max 10 submissions per day per IP

const DUPLICATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

/**
 * In-memory IP submission timestamps and duplicate payload hashes.
 * NOTE: For multi-instance / serverless production deployments, replace these Maps
 * with a shared Redis store (e.g., Upstash Ratelimit) so counters persist across instances.
 */
const ipSubmissionsMap = new Map<string, number[]>();
const recentPayloadHashes = new Map<string, number>();

function getSigningSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error('Missing AUTH_SECRET for form token signing.');
  }
  return secret;
}

function signTimestamp(timestampStr: string): string {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(`zv-form:${timestampStr}`)
    .digest('hex');
}

/**
 * Generates an HMAC-signed timestamp token representing when a public form was rendered.
 */
export function createFormStartToken(nowMs = Date.now()): string {
  const ts = String(nowMs);
  return `${ts}.${signTimestamp(ts)}`;
}

export function verifyFormStartToken(
  token: unknown
): { ok: true } | { ok: false; reason: 'too_fast' | 'invalid' } {
  if (typeof token !== 'string' || !token.includes('.')) {
    return { ok: false, reason: 'invalid' };
  }

  const [tsPart, sigPart] = token.trim().split('.');
  if (!tsPart || !sigPart || !/^\d{10,16}$/.test(tsPart)) {
    return { ok: false, reason: 'invalid' };
  }

  let expectedHex: string;
  try {
    expectedHex = signTimestamp(tsPart);
  } catch {
    return { ok: false, reason: 'invalid' };
  }

  const providedBuf = Buffer.from(sigPart, 'utf8');
  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { ok: false, reason: 'invalid' };
  }

  const issuedAt = Number(tsPart);
  const now = Date.now();
  const elapsed = now - issuedAt;

  if (!Number.isFinite(issuedAt) || elapsed < -5000 || elapsed > MAX_TOKEN_AGE_MS) {
    return { ok: false, reason: 'invalid' };
  }

  if (elapsed < MIN_SUBMIT_ELAPSED_MS) {
    return { ok: false, reason: 'too_fast' };
  }

  return { ok: true };
}

/**
 * Extracts client IP from x-forwarded-for (transient rate-limiting only; NEVER stored in DB).
 */
export async function getRequestClientIp(): Promise<string> {
  const headerStore = await headers();
  const forwarded = headerStore.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return headerStore.get('x-real-ip')?.trim() || 'unknown';
}

export function checkIpSubmissionRateLimit(ip: string): {
  allowed: boolean;
  message?: string;
} {
  const now = Date.now();
  const history = (ipSubmissionsMap.get(ip) ?? []).filter(
    (ts) => now - ts < DAY_WINDOW_MS
  );

  const recentTenMin = history.filter((ts) => now - ts < SHORT_WINDOW_MS);

  if (recentTenMin.length >= SHORT_WINDOW_MAX) {
    ipSubmissionsMap.set(ip, history);
    return {
      allowed: false,
      message:
        'Too many requests in a short period. Please wait 10 minutes before submitting again.',
    };
  }

  if (history.length >= DAY_WINDOW_MAX) {
    ipSubmissionsMap.set(ip, history);
    return {
      allowed: false,
      message:
        'Daily submission limit reached. Please reach out via email at inbox@zenvisoft.io.',
    };
  }

  return { allowed: true };
}

export function recordIpSubmission(ip: string): void {
  const now = Date.now();
  const history = (ipSubmissionsMap.get(ip) ?? []).filter(
    (ts) => now - ts < DAY_WINDOW_MS
  );
  history.push(now);
  ipSubmissionsMap.set(ip, history);
}

export function computeDuplicateFingerprint(
  email: string,
  body: string
): string {
  const normalized = `${email.trim().toLowerCase()}|${body
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()}`;
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

export function isRecentDuplicateInMemory(fingerprint: string): boolean {
  const now = Date.now();
  for (const [key, expiresAt] of recentPayloadHashes.entries()) {
    if (expiresAt <= now) {
      recentPayloadHashes.delete(key);
    }
  }
  const existingExpiry = recentPayloadHashes.get(fingerprint);
  return Boolean(existingExpiry && existingExpiry > now);
}

export function markRecentSubmissionFingerprint(fingerprint: string): void {
  recentPayloadHashes.set(fingerprint, Date.now() + DUPLICATE_WINDOW_MS);
}

