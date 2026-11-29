'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE_NAME, createAdminToken } from '@/lib/admin-auth';

export interface AuthActionResult {
  success: boolean;
  message: string;
}

export async function loginAdminAction(
  _prevState: AuthActionResult,
  formData: FormData
): Promise<AuthActionResult> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  const expectedEmail = process.env.ADMIN_EMAIL || 'admin@zenvisoft.com';
  const expectedPassword = process.env.ADMIN_PASSWORD || 'zenvisoft2026';

  if (
    email.toLowerCase() !== expectedEmail.toLowerCase() ||
    password !== expectedPassword
  ) {
    return {
      success: false,
      message: 'Invalid admin email or password.',
    };
  }

  const token = await createAdminToken(email);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect('/admin');
}

export async function logoutAdminAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect('/login');
}

