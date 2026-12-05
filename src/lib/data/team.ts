import { cache } from 'react';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { deriveTeamInitials } from '@/lib/team-themes';
import {
  TeamMember,
  type ITeamEducation,
  type ITeamExperienceStat,
  type ITeamMember,
  type ITeamPortfolioHighlight,
  type ITeamProjectHistory,
  type ITeamSkillGroup,
  type ITeamWorkExperience,
} from '@/models/TeamMember';
import type { AvatarTheme, ImageAsset, TeamDepartment } from '@/types';

export interface TeamPortfolioHighlightDTO {
  company: string;
  summary: string;
  url: string;
}

export interface TeamExperienceStatDTO {
  skill: string;
  years: string;
}

export interface TeamWorkExperienceDTO {
  role: string;
  company: string;
  period: string;
  highlights: string[];
  technologies: string[];
}

export interface TeamProjectHistoryDTO {
  title: string;
  role: string;
  period: string;
  description: string;
  technologies: string[];
  url: string;
}

export interface TeamEducationDTO {
  degree: string;
  institution: string;
  period: string;
  description: string;
}

export interface TeamSkillGroupDTO {
  category: string;
  items: string[];
}

/**
 * Full serializable DTO used strictly inside `/dashboard/team` (never sent to public pages).
 */
export interface AdminTeamMemberDTO {
  id: string;
  slug: string;
  fullName: string;
  roleTitle: string;
  department: TeamDepartment;
  specialtyTag: string;
  initials: string;
  avatarTheme: AvatarTheme;
  photo: ImageAsset;
  bio: string;
  fullBio: string;
  location: string;
  memberSince: string;
  isVerified: boolean;
  verifiedLabel: string;
  isAvailable: boolean;
  availabilityText: string;
  expertise: string[];
  portfolioHighlights: TeamPortfolioHighlightDTO[];
  experienceStats: TeamExperienceStatDTO[];
  workExperience: TeamWorkExperienceDTO[];
  projectHistory: TeamProjectHistoryDTO[];
  education: TeamEducationDTO[];
  skills: TeamSkillGroupDTO[];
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
  slug: string;
  fullName: string;
  roleTitle: string;
  department: TeamDepartment;
  specialtyTag: string;
  initials: string;
  avatarTheme: AvatarTheme;
  photoUrl: string;
  bio: string;
  fullBio: string;
  location: string;
  memberSince: string;
  isVerified: boolean;
  verifiedLabel: string;
  isAvailable: boolean;
  availabilityText: string;
  expertise: string[];
  portfolioHighlights: TeamPortfolioHighlightDTO[];
  experienceStats: TeamExperienceStatDTO[];
  workExperience: TeamWorkExperienceDTO[];
  projectHistory: TeamProjectHistoryDTO[];
  education: TeamEducationDTO[];
  skills: TeamSkillGroupDTO[];
  socials: {
    github: string;
    linkedin: string;
    facebook: string;
  };
  order: number;
}

function normalizeStringArray(arr?: unknown[]): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
}

function normalizePortfolioHighlights(
  items?: Partial<ITeamPortfolioHighlight>[]
): TeamPortfolioHighlightDTO[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => ({
      company: item.company?.trim() || '',
      summary: item.summary?.trim() || '',
      url: item.url?.trim() || '',
    }))
    .filter((item) => Boolean(item.company));
}

function normalizeExperienceStats(
  items?: Partial<ITeamExperienceStat>[]
): TeamExperienceStatDTO[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => ({
      skill: item.skill?.trim() || '',
      years: item.years?.trim() || '',
    }))
    .filter((item) => Boolean(item.skill && item.years));
}

function normalizeWorkExperience(
  items?: Partial<ITeamWorkExperience>[]
): TeamWorkExperienceDTO[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => ({
      role: item.role?.trim() || '',
      company: item.company?.trim() || '',
      period: item.period?.trim() || '',
      highlights: normalizeStringArray(item.highlights),
      technologies: normalizeStringArray(item.technologies),
    }))
    .filter((item) => Boolean(item.role && item.company));
}

function normalizeProjectHistory(
  items?: Partial<ITeamProjectHistory>[]
): TeamProjectHistoryDTO[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => ({
      title: item.title?.trim() || '',
      role: item.role?.trim() || '',
      period: item.period?.trim() || '',
      description: item.description?.trim() || '',
      technologies: normalizeStringArray(item.technologies),
      url: item.url?.trim() || '',
    }))
    .filter((item) => Boolean(item.title));
}

function normalizeEducation(
  items?: Partial<ITeamEducation>[]
): TeamEducationDTO[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => ({
      degree: item.degree?.trim() || '',
      institution: item.institution?.trim() || '',
      period: item.period?.trim() || '',
      description: item.description?.trim() || '',
    }))
    .filter((item) => Boolean(item.degree && item.institution));
}

function normalizeSkillGroups(
  items?: Partial<ITeamSkillGroup>[]
): TeamSkillGroupDTO[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => ({
      category: item.category?.trim() || '',
      items: normalizeStringArray(item.items),
    }))
    .filter((item) => Boolean(item.category && item.items.length > 0));
}

function extractSharedProfileFields(doc: Partial<ITeamMember> & { _id: unknown }) {
  const fullName = doc.fullName?.trim() || '';
  return {
    id: String(doc._id),
    slug: doc.slug?.trim() || '',
    fullName,
    roleTitle: doc.roleTitle?.trim() || '',
    department: doc.department ?? ('Development' as TeamDepartment),
    specialtyTag: doc.specialtyTag?.trim() || '',
    initials:
      doc.initials?.trim().toUpperCase() || deriveTeamInitials(fullName),
    avatarTheme: doc.avatarTheme ?? ('teal' as AvatarTheme),
    bio: doc.bio?.trim() || '',
    fullBio: doc.fullBio?.trim() || '',
    location: doc.location?.trim() || '',
    memberSince: doc.memberSince?.trim() || '',
    isVerified: doc.isVerified !== false,
    verifiedLabel: doc.verifiedLabel?.trim() || '',
    isAvailable: doc.isAvailable !== false,
    availabilityText: doc.availabilityText?.trim() || '',
    expertise: normalizeStringArray(doc.expertise),
    portfolioHighlights: normalizePortfolioHighlights(doc.portfolioHighlights),
    experienceStats: normalizeExperienceStats(doc.experienceStats),
    workExperience: normalizeWorkExperience(doc.workExperience),
    projectHistory: normalizeProjectHistory(doc.projectHistory),
    education: normalizeEducation(doc.education),
    skills: normalizeSkillGroups(doc.skills),
    socials: {
      github: doc.socials?.github?.trim() || '',
      linkedin: doc.socials?.linkedin?.trim() || '',
      facebook: doc.socials?.facebook?.trim() || '',
    },
    order: typeof doc.order === 'number' ? doc.order : 0,
  };
}

function serializeForAdmin(
  doc: Partial<ITeamMember> & { _id: unknown }
): AdminTeamMemberDTO {
  return {
    ...extractSharedProfileFields(doc),
    photo: {
      url: typeof doc.photo?.url === 'string' ? doc.photo.url.trim() : '',
      publicId:
        typeof doc.photo?.publicId === 'string'
          ? doc.photo.publicId.trim()
          : '',
    },
    isVisible: Boolean(doc.isVisible),
  };
}

function serializeForPublic(
  doc: Partial<ITeamMember> & { _id: unknown }
): PublicTeamMemberDTO {
  return {
    ...extractSharedProfileFields(doc),
    photoUrl: typeof doc.photo?.url === 'string' ? doc.photo.url.trim() : '',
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

export const getVisibleTeamMemberBySlugOrId = cache(
  async (slugOrId: string): Promise<PublicTeamMemberDTO | null> => {
    const trimmed = slugOrId?.trim();
    if (!trimmed) return null;

    try {
      await connectDB();
      const normalized = trimmed.toLowerCase();

      let doc = await TeamMember.findOne({
        slug: normalized,
        isVisible: true,
      }).lean();

      if (!doc && mongoose.isValidObjectId(trimmed)) {
        doc = await TeamMember.findOne({
          _id: trimmed,
          isVisible: true,
        }).lean();
      }

      if (!doc) return null;
      return serializeForPublic(doc);
    } catch (error) {
      console.warn(
        '[getVisibleTeamMemberBySlugOrId]: Returning null.',
        error instanceof Error ? error.message : 'Unknown error'
      );
      return null;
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
