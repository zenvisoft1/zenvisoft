import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'zenvisoft_admin_session';

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    'zv_9f8e7d6c5b4a3210_zenvisoft_admin_secret_key'
  );
}

async function signPayload(payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(getSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(payload)
  );
  const hex = Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${payload}.${hex}`;
}

export async function createAdminToken(email: string): Promise<string> {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = btoa(JSON.stringify({ email, role: 'ADMIN', exp }));
  return signPayload(payload);
}

export async function verifyAdminToken(token?: string): Promise<boolean> {
  if (!token || !token.includes('.')) return false;
  const [payload] = token.split('.');
  if (!payload) return false;

  try {
    const expected = await signPayload(payload);
    if (expected !== token) return false;

    const decoded = JSON.parse(atob(payload)) as {
      email?: string;
      role?: string;
      exp?: number;
    };
    if (decoded.role !== 'ADMIN' || !decoded.exp) return false;
    return decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

export async function requireAdmin(): Promise<void> {
  const isAuthed = await isAdminAuthenticated();
  if (!isAuthed) {
    throw new Error('Unauthorized: Admin login required.');
  }
}

