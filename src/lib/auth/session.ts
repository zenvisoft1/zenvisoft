import { cookies } from 'next/headers';
import { jwtVerify, SignJWT } from 'jose';
import type { UserRole } from '@/types';

export const SESSION_COOKIE_NAME = 'zv_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  id: string;
  role: UserRole;
}

function getAuthSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 16) {
    throw new Error(
      'Missing or weak AUTH_SECRET environment variable. Set a strong AUTH_SECRET (16+ chars) in .env.local.'
    );
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(
  userId: string,
  role: UserRole
): Promise<string> {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getAuthSecretKey());
}

export async function verifySessionToken(
  token?: string
): Promise<SessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getAuthSecretKey(), {
      algorithms: ['HS256'],
    });

    const userId = payload.sub;
    const role = payload.role;

    if (
      typeof userId !== 'string' ||
      !userId ||
      (role !== 'admin' && role !== 'editor')
    ) {
      return null;
    }

    return { id: userId, role };
  } catch {
    return null;
  }
}

export async function createSession(
  userId: string,
  role: UserRole
): Promise<void> {
  const token = await signSessionToken(userId, role);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

