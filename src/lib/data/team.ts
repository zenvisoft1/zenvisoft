import { cache } from 'react';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { deriveTeamInitials } from '@/lib/team-themes';
import { TeamMember, type ITeamMember } from '@/models/TeamMember';
import type { AvatarTheme, ImageAsset, TeamDepartment } from '@/types';

/**
 * Full serializable DTO used strictly inside `/dashboard/team` (never sent to public pages).
 */
export interface AdminTeamMemberDTO {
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
}

/**
 * Sanitized public DTO containing ONLY fields rendered on public pages.
 * Strips `isVisible`, `photo.publicId`, `createdAt`, and `updatedAt`.
 */
export interface PublicTeamMemberDTO {
  id: string;
  fullName: string;
  roleTitle: string;
  department: TeamDepartment;
  specialtyTag: string;
  initials: string;
  avatarTheme: AvatarTheme;
  photoUrl: string;
  bio: string;
  socials: {
    github: string;
    linkedin: string;
    facebook: string;
  };
  order: number;
}

function serializeForAdmin(
  doc: Partial<ITeamMember> & { _id: unknown }
): AdminTeamMemberDTO {
  const fullName = doc.fullName?.trim() || '';
  return {
    id: String(doc._id),
    fullName,
    roleTitle: doc.roleTitle?.trim() || '',
    department: doc.department ?? 'Development',
    specialtyTag: doc.specialtyTag?.trim() || '',
    initials:
      doc.initials?.trim().toUpperCase() || deriveTeamInitials(fullName),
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
  };
}

function serializeForPublic(
  doc: Partial<ITeamMember> & { _id: unknown }
): PublicTeamMemberDTO {
  const fullName = doc.fullName?.trim() || '';
  return {
    id: String(doc._id),
    fullName,
    roleTitle: doc.roleTitle?.trim() || '',
    department: doc.department ?? 'Development',
    specialtyTag: doc.specialtyTag?.trim() || '',
    initials:
      doc.initials?.trim().toUpperCase() || deriveTeamInitials(fullName),
    avatarTheme: doc.avatarTheme ?? 'teal',
    photoUrl: typeof doc.photo?.url === 'string' ? doc.photo.url.trim() : '',
    bio: doc.bio?.trim() || '',
    socials: {
      github: doc.socials?.github?.trim() || '',
      linkedin: doc.socials?.linkedin?.trim() || '',
      facebook: doc.socials?.facebook?.trim() || '',
    },
    order: typeof doc.order === 'number' ? doc.order : 0,
  };
}

export const getAllTeamForAdmin = cache(
  async (): Promise<AdminTeamMemberDTO[]> => {
    await connectDB();
    const docs = await TeamMember.find()
      .sort({ order: 1, createdAt: 1 })
      .lean();
    return docs.map((doc) => serializeForAdmin(doc));
  }
);

export const getTeamMemberById = cache(
  async (id: string): Promise<AdminTeamMemberDTO | null> => {
    const trimmed = id?.trim();
    if (!trimmed || !mongoose.isValidObjectId(trimmed)) {
      return null;
    }

    await connectDB();
    const doc = await TeamMember.findById(trimmed).lean();
    if (!doc) return null;
    return serializeForAdmin(doc);
  }
);

export const getVisibleTeam = cache(
  async (): Promise<PublicTeamMemberDTO[]> => {
    try {
      await connectDB();
      const docs = await TeamMember.find({ isVisible: true })
        .sort({ order: 1, createdAt: 1 })
        .lean();
      return docs.map((doc) => serializeForPublic(doc));
    } catch (error) {
      console.warn(
        '[getVisibleTeam]: Returning empty list.',
        error instanceof Error ? error.message : 'Unknown error'
      );
      return [];
    }
  }
);

export const getVisibleTeamByDepartment = cache(
  async (): Promise<Record<TeamDepartment, PublicTeamMemberDTO[]>> => {
    const members = await getVisibleTeam();
    const grouped: Record<TeamDepartment, PublicTeamMemberDTO[]> = {
      Leadership: [],
      Development: [],
      Design: [],
      Marketing: [],
    };

    for (const member of members) {
      if (member.department in grouped) {
        grouped[member.department].push(member);
      } else {
        grouped.Development.push(member);
      }
    }

    return grouped;
  }
);
