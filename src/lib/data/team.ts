import { cache } from 'react';
import { revalidatePath } from 'next/cache';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { DEFAULT_TEAM_MEMBERS } from '@/lib/default-data';
import { TeamMember, type ITeamMember } from '@/models/TeamMember';
import type { AvatarTheme, ImageAsset, TeamDepartment } from '@/types';

export interface TeamMemberDTO {
  id: string;
  fullName: string;
  roleTitle: string;
  department: TeamDepartment;
  specialtyTag: string;
  initials: string;
  avatarTheme: AvatarTheme;
  photo: ImageAsset;
  bio: string;
  socials: {
    github: string;
    linkedin: string;
    facebook: string;
  };
  order: number;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

const DEFAULT_THEMES: AvatarTheme[] = ['teal', 'lime', 'violet', 'sand'];
const DEFAULT_DEPARTMENTS: TeamDepartment[] = [
  'Leadership',
  'Design',
  'Development',
  'Development',
];

export function deriveInitials(fullName: string): string {
  const letters = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.replace(/[^a-zA-Z0-9]/g, '')[0]?.toUpperCase() ?? '')
    .filter(Boolean)
    .join('');

  if (letters.length >= 2) {
    return letters.slice(0, 3);
  }
  const fallback = fullName.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return (fallback.slice(0, 2) || 'ZV').padEnd(2, 'Z');
}

function serializeTeamMember(
  doc: Partial<ITeamMember> & { _id: unknown }
): TeamMemberDTO {
  const fullName = doc.fullName?.trim() || '';
  return {
    id: String(doc._id),
    fullName,
    roleTitle: doc.roleTitle?.trim() || '',
    department: doc.department ?? 'Development',
    specialtyTag: doc.specialtyTag?.trim() || '',
    initials: doc.initials?.trim().toUpperCase() || deriveInitials(fullName),
    avatarTheme: doc.avatarTheme ?? 'teal',
    photo: {
      url: typeof doc.photo?.url === 'string' ? doc.photo.url.trim() : '',
      publicId:
        typeof doc.photo?.publicId === 'string'
          ? doc.photo.publicId.trim()
          : '',
    },
    bio: doc.bio?.trim() || '',
    socials: {
      github: doc.socials?.github?.trim() || '',
      linkedin: doc.socials?.linkedin?.trim() || '',
      facebook: doc.socials?.facebook?.trim() || '',
    },
    order: typeof doc.order === 'number' ? doc.order : 0,
    isVisible: Boolean(doc.isVisible),
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.createdAt ?? Date.now()).toISOString()
      : new Date().toISOString(),
  };
}

function getFallbackTeamMembers(): TeamMemberDTO[] {
  const nowIso = new Date().toISOString();
  return DEFAULT_TEAM_MEMBERS.map((item, idx) => ({
    id: `fallback-team-${idx + 1}`,
    fullName: item.name,
    roleTitle: item.role,
    department: DEFAULT_DEPARTMENTS[idx % DEFAULT_DEPARTMENTS.length]!,
    specialtyTag: item.credential,
    initials: deriveInitials(item.name),
    avatarTheme: DEFAULT_THEMES[idx % DEFAULT_THEMES.length]!,
    photo: {
      url: item.imageUrl,
      publicId: '',
    },
    bio: '',
    socials: {
      github: '',
      linkedin: item.linkedinUrl || '',
      facebook: item.facebookUrl || '',
    },
    order: item.order ?? idx + 1,
    isVisible: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  }));
}

/**
 * Loads visible team members for the public website (`/` and `/about`).
 * - When MongoDB has at least one TeamMember document, returns strictly the visible (`isVisible: true`) DB records sorted by `order`.
 * - When the collection is completely empty (0 documents) or unreachable during offline build, falls back to starter defaults.
 */
export const getPublicTeamMembersList = cache(
  async (): Promise<TeamMemberDTO[]> => {
    try {
      await connectDB();
      const [visibleDocs, totalCount] = await Promise.all([
        TeamMember.find({ isVisible: true })
          .sort({ order: 1, createdAt: 1 })
          .lean(),
        TeamMember.countDocuments(),
      ]);

      if (totalCount > 0) {
        return visibleDocs.map((doc) => serializeTeamMember(doc));
      }
    } catch (error) {
      console.warn(
        '[getPublicTeamMembersList]: Falling back to default team members.',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }

    return getFallbackTeamMembers();
  }
);

/**
 * Loads all team members (visible and hidden) for `/dashboard/team`.
 */
export async function getAdminTeamMembersList(): Promise<TeamMemberDTO[]> {
  await connectDB();
  const docs = await TeamMember.find()
    .sort({ order: 1, createdAt: 1 })
    .lean();
  return docs.map((doc) => serializeTeamMember(doc));
}

/**
 * Loads a single team member by ID for `/dashboard/team/[id]/edit`.
 */
export async function getAdminTeamMemberById(
  id: string
): Promise<TeamMemberDTO | null> {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  await connectDB();
  const doc = await TeamMember.findById(id).lean();
  if (!doc) return null;
  return serializeTeamMember(doc);
}

/**
 * Revalidates all public and dashboard pages displaying team members.
 */
export function revalidateTeamPaths(): void {
  revalidatePath('/');
  revalidatePath('/about');
  revalidatePath('/dashboard/team');
  revalidatePath('/dashboard');
}

