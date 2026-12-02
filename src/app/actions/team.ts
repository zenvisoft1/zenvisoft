'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { deleteImage } from '@/lib/cloudinary';
import { connectDB } from '@/lib/db';
import { cleanupReplacedImages } from '@/lib/media';
import { parseSerializedImage } from '@/lib/media-constants';
import { deriveTeamInitials } from '@/lib/team-themes';
import { createTeamMemberSchema, objectIdSchema } from '@/lib/validations';
import { TeamMember } from '@/models/TeamMember';

export interface TeamActionResult {
  success: boolean;
  message: string;
  id?: string;
  fieldErrors?: Record<string, string[]>;
}

const moveDirectionSchema = z.enum(['up', 'down']);

function revalidateTeamRoutes(): void {
  revalidatePath('/dashboard/team');
  revalidatePath('/about');
  revalidatePath('/team');
  revalidatePath('/');
}

function collectFieldErrors(
  issues: Array<{ path: PropertyKey[]; message: string }>
): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join('.') || 'form';
    if (!fieldErrors[key]) {
      fieldErrors[key] = [];
    }
    fieldErrors[key]!.push(issue.message);
  }
  return fieldErrors;
}

function normalizeTeamInput(
  raw: unknown,
  fallbackOrder?: number
): Record<string, unknown> {
  if (raw instanceof FormData) {
    const fullName = String(raw.get('fullName') ?? '').trim();
    const rawInitials = String(raw.get('initials') ?? '')
      .trim()
      .toUpperCase();
    const orderEntry = raw.get('order');
    const orderStr =
      typeof orderEntry === 'string' ? orderEntry.trim() : '';
    const isVisibleEntry = raw.get('isVisible');

    return {
      fullName,
      roleTitle: String(raw.get('roleTitle') ?? '').trim(),
      department: String(raw.get('department') ?? 'Development').trim(),
      specialtyTag: String(raw.get('specialtyTag') ?? '').trim(),
      initials: rawInitials || (fullName ? deriveTeamInitials(fullName) : ''),
      avatarTheme: String(raw.get('avatarTheme') ?? 'teal').trim(),
      photo: parseSerializedImage(raw.get('photo')) ?? {
        url: '',
        publicId: '',
      },
      bio: String(raw.get('bio') ?? '').trim(),
      socials: {
        github: String(raw.get('socials.github') ?? raw.get('github') ?? '').trim(),
        linkedin: String(
          raw.get('socials.linkedin') ?? raw.get('linkedin') ?? ''
        ).trim(),
        facebook: String(
          raw.get('socials.facebook') ?? raw.get('facebook') ?? ''
        ).trim(),
      },
      order: orderStr === '' && fallbackOrder !== undefined ? fallbackOrder : orderStr,
      isVisible:
        isVisibleEntry === 'true' ||
        isVisibleEntry === 'on' ||
        isVisibleEntry === '1',
    };
  }

  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    const fullName =
      typeof obj.fullName === 'string' ? obj.fullName.trim() : '';
    const rawInitials =
      typeof obj.initials === 'string' ? obj.initials.trim().toUpperCase() : '';
    const hasExplicitOrder =
      obj.order !== undefined && obj.order !== null && obj.order !== '';

    return {
      ...obj,
      fullName,
      initials: rawInitials || (fullName ? deriveTeamInitials(fullName) : ''),
      photo:
        obj.photo && typeof obj.photo === 'object'
          ? obj.photo
          : { url: '', publicId: '' },
      order: hasExplicitOrder ? obj.order : (fallbackOrder ?? 0),
    };
  }

  return {};
}

export async function createTeamMember(
  input: unknown
): Promise<TeamActionResult> {
  await requireAdmin();

  try {
    await connectDB();

    const highestDoc = await TeamMember.findOne()
      .sort({ order: -1 })
      .select('order')
      .lean();
    const nextOrder = (highestDoc?.order ?? 0) + 1;

    const normalized = normalizeTeamInput(input, nextOrder);
    const parsed = createTeamMemberSchema.safeParse(normalized);

    if (!parsed.success) {
      return {
        success: false,
        message:
          parsed.error.issues[0]?.message ||
          'Please review the highlighted fields and try again.',
        fieldErrors: collectFieldErrors(parsed.error.issues),
      };
    }

    const created = await TeamMember.create(parsed.data);
    revalidateTeamRoutes();

    return {
      success: true,
      message: `${parsed.data.fullName} added to Team Members.`,
      id: String(created._id),
    };
  } catch (error) {
    console.error(
      '[createTeamMember]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message: 'Unable to create team member right now. Please try again.',
    };
  }
}

export async function updateTeamMember(
  id: string,
  input: unknown
): Promise<TeamActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid team member identifier.',
    };
  }

  const normalized = normalizeTeamInput(input);
  const parsed = createTeamMemberSchema.safeParse(normalized);

  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ||
        'Please review the highlighted fields and try again.',
      fieldErrors: collectFieldErrors(parsed.error.issues),
    };
  }

  try {
    await connectDB();
    const existing = await TeamMember.findById(validId.data);

    if (!existing) {
      return {
        success: false,
        message: 'Team member not found.',
      };
    }

    const previousPhoto = existing.photo
      ? {
          url: existing.photo.url ?? '',
          publicId: existing.photo.publicId ?? '',
        }
      : null;

    existing.fullName = parsed.data.fullName;
    existing.roleTitle = parsed.data.roleTitle;
    existing.department = parsed.data.department;
    existing.specialtyTag = parsed.data.specialtyTag;
    existing.initials = parsed.data.initials;
    existing.avatarTheme = parsed.data.avatarTheme;
    existing.photo = parsed.data.photo;
    existing.bio = parsed.data.bio;
    existing.socials = parsed.data.socials;
    existing.order = parsed.data.order;
    existing.isVisible = parsed.data.isVisible;

    await existing.save();

    // Cleanup replaced or removed Cloudinary photo (strictly zenvisoft/*)
    await cleanupReplacedImages(previousPhoto, parsed.data.photo);

    revalidateTeamRoutes();

    return {
      success: true,
      message: `${parsed.data.fullName} updated successfully.`,
      id: String(existing._id),
    };
  } catch (error) {
    console.error(
      '[updateTeamMember]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message: 'Unable to update team member right now. Please try again.',
    };
  }
}

export async function deleteTeamMember(id: string): Promise<TeamActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid team member identifier.',
    };
  }

  try {
    await connectDB();
    const deleted = await TeamMember.findByIdAndDelete(validId.data);

    if (!deleted) {
      return {
        success: false,
        message: 'Team member not found.',
      };
    }

    const publicId = deleted.photo?.publicId?.trim() ?? '';
    if (publicId.startsWith('zenvisoft/') && !publicId.includes('..')) {
      await deleteImage(publicId).catch(() => undefined);
    }

    revalidateTeamRoutes();

    return {
      success: true,
      message: `${deleted.fullName} deleted.`,
      id: validId.data,
    };
  } catch (error) {
    console.error(
      '[deleteTeamMember]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message: 'Unable to delete team member right now.',
    };
  }
}

export async function toggleTeamVisibility(
  id: string
): Promise<TeamActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid team member identifier.',
    };
  }

  try {
    await connectDB();
    const member = await TeamMember.findById(validId.data);

    if (!member) {
      return {
        success: false,
        message: 'Team member not found.',
      };
    }

    member.isVisible = !member.isVisible;
    await member.save();

    revalidateTeamRoutes();

    return {
      success: true,
      message: member.isVisible
        ? `${member.fullName} is now visible on the site.`
        : `${member.fullName} is now hidden from the site.`,
      id: String(member._id),
    };
  } catch {
    return {
      success: false,
      message: 'Unable to toggle member visibility right now.',
    };
  }
}

export async function moveTeamMember(
  id: string,
  direction: 'up' | 'down'
): Promise<TeamActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  const validDirection = moveDirectionSchema.safeParse(direction);

  if (!validId.success || !validDirection.success) {
    return {
      success: false,
      message: 'Invalid reorder request.',
    };
  }

  try {
    await connectDB();
    const members = await TeamMember.find().sort({ order: 1, createdAt: 1 });
    const index = members.findIndex((doc) => String(doc._id) === validId.data);

    if (index === -1) {
      return {
        success: false,
        message: 'Team member not found.',
      };
    }

    const neighbourIndex =
      validDirection.data === 'up' ? index - 1 : index + 1;

    if (neighbourIndex < 0 || neighbourIndex >= members.length) {
      return {
        success: true,
        message: 'Already at the edge of the list.',
        id: validId.data,
      };
    }

    const current = members[index]!;
    const neighbour = members[neighbourIndex]!;

    if (current.order !== neighbour.order) {
      const tempOrder = current.order;
      current.order = neighbour.order;
      neighbour.order = tempOrder;
      await Promise.all([current.save(), neighbour.save()]);
    } else {
      // Normalize duplicate orders first, then swap
      const reordered = [...members];
      reordered.splice(index, 1);
      reordered.splice(neighbourIndex, 0, current);
      await Promise.all(
        reordered.map((doc, idx) =>
          TeamMember.findByIdAndUpdate(doc._id, { $set: { order: idx + 1 } })
        )
      );
    }

    revalidateTeamRoutes();

    return {
      success: true,
      message: 'Display order updated.',
      id: validId.data,
    };
  } catch {
    return {
      success: false,
      message: 'Unable to update display order right now.',
    };
  }
}
