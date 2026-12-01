import { redirect } from 'next/navigation';
import { connectDB } from '@/lib/db';
import { User } from '@/models/User';
import type { UserRole } from '@/types';
import { getSession } from './session';

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

/**
 * Verifies the zv_session JWT cookie AND loads the active User document from MongoDB.
 * Returns null without redirecting if missing, expired, deleted, or inactive (for API Route Handlers).
 */
export async function getAdminOrNull(): Promise<AuthenticatedAdmin | null> {
  const session = await getSession();
  if (!session?.id) {
    return null;
  }

  try {
    await connectDB();
    const user = await User.findById(session.id)
      .select('name email role isActive')
      .lean();

    if (!user || !user.isActive) {
      return null;
    }

    return {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch {
    return null;
  }
}

/**
 * Verifies the zv_session JWT cookie AND loads the active User document from MongoDB.
 * Redirects immediately to /login if missing, expired, deleted, or inactive (for Pages & Server Actions).
 */
export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const admin = await getAdminOrNull();
  if (!admin) {
    redirect('/login');
  }
  return admin;
}
