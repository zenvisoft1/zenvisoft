'use server';

import { requireAdmin } from '@/lib/auth';
import { deriveInitials, revalidateTeamPaths } from '@/lib/data/team';
import { connectDB } from '@/lib/db';
import { cleanupReplacedImages } from '@/lib/media';
import { parseSerializedImage } from '@/lib/media-constants';
import { createTeamMemberSchema, objectIdSchema } from '@/lib/validations';
import { TeamMember } from '@/models/TeamMember';

export interface TeamMemberFormActionState {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

function extractFormInput(formData: FormData) {
  const fullName = String(formData.get('fullName') ?? '').trim();
  const rawInitials = String(formData.get('initials') ?? '')
    .trim()
    .toUpperCase();
  const initials = rawInitials || (fullName ? deriveInitials(fullName) : '');
  const photo = parseSerializedImage(formData.get('photo')) ?? {
    url: '',
    publicId: '',
  };

  const isVisibleRaw = formData.get('isVisible');
  const isVisible =
    isVisibleRaw === 'true' || isVisibleRaw === 'on' || isVisibleRaw === '1';

  return {
    fullName,
    roleTitle: String(formData.get('roleTitle') ?? '').trim(),
    department: String(formData.get('department') ?? 'Development').trim(),
    specialtyTag: String(formData.get('specialtyTag') ?? '').trim(),
    initials,
    avatarTheme: String(formData.get('avatarTheme') ?? 'teal').trim(),
    photo,
    bio: String(formData.get('bio') ?? '').trim(),
    socials: {
      github: String(formData.get('github') ?? '').trim(),
      linkedin: String(formData.get('linkedin') ?? '').trim(),
      facebook: String(formData.get('facebook') ?? '').trim(),
    },
    order: Number(formData.get('order') ?? 0),
    isVisible,
  };
}

function formatZodFieldErrors(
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

export async function createTeamMemberAction(
  _prevState: TeamMemberFormActionState,
  formData: FormData
): Promise<TeamMemberFormActionState> {
  await requireAdmin();

  const rawInput = extractFormInput(formData);
  const parsed = createTeamMemberSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ||
        'Please fix the highlighted fields and try again.',
      errors: formatZodFieldErrors(parsed.error.issues),
    };
  }

  try {
    await connectDB();
    await TeamMember.create(parsed.data);
    revalidateTeamPaths();

    return {
      success: true,
      message: `${parsed.data.fullName} added to the team.`,
    };
  } catch (error) {
    console.error(
      '[createTeamMemberAction]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message: 'Unable to save team member right now. Please try again.',
    };
  }
}

export async function updateTeamMemberAction(
  memberId: string,
  _prevState: TeamMemberFormActionState,
  formData: FormData
): Promise<TeamMemberFormActionState> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(memberId);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid team member ID.',
    };
  }

  const rawInput = extractFormInput(formData);
  const parsed = createTeamMemberSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ||
        'Please fix the highlighted fields and try again.',
      errors: formatZodFieldErrors(parsed.error.issues),
    };
  }

  try {
    await connectDB();
    const existing = await TeamMember.findById(validId.data);

    if (!existing) {
      return {
        success: false,
        message: 'Team member no longer exists.',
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

    // Clean up replaced Cloudinary photo after DB update succeeds
    await cleanupReplacedImages(previousPhoto, parsed.data.photo);

    revalidateTeamPaths();

    return {
      success: true,
      message: `${parsed.data.fullName} updated successfully.`,
    };
  } catch (error) {
    console.error(
      '[updateTeamMemberAction]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message: 'Unable to update team member right now. Please try again.',
    };
  }
}

export async function toggleTeamMemberVisibilityAction(
  memberId: string
): Promise<{ success: boolean; isVisible?: boolean; message: string }> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(memberId);
  if (!validId.success) {
    return { success: false, message: 'Invalid team member ID.' };
  }

  try {
    await connectDB();
    const member = await TeamMember.findById(validId.data);
    if (!member) {
      return { success: false, message: 'Team member not found.' };
    }

    member.isVisible = !member.isVisible;
    await member.save();
    revalidateTeamPaths();

    return {
      success: true,
      isVisible: member.isVisible,
      message: member.isVisible
        ? `${member.fullName} is now visible on the website.`
        : `${member.fullName} is now hidden from the website.`,
    };
  } catch {
    return {
      success: false,
      message: 'Failed to update visibility.',
    };
  }
}

export async function reorderTeamMemberAction(
  memberId: string,
  direction: 'up' | 'down'
): Promise<{ success: boolean; message: string }> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(memberId);
  if (!validId.success) {
    return { success: false, message: 'Invalid team member ID.' };
  }

  try {
    await connectDB();
    const members = await TeamMember.find().sort({ order: 1, createdAt: 1 });
    const currentIndex = members.findIndex(
      (m) => String(m._id) === validId.data
    );

    if (currentIndex === -1) {
      return { success: false, message: 'Team member not found.' };
    }

    const swapIndex =
      direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (swapIndex < 0 || swapIndex >= members.length) {
      return { success: true, message: 'Already at boundary.' };
    }

    const reordered = [...members];
    const [moved] = reordered.splice(currentIndex, 1);
    if (!moved) {
      return { success: false, message: 'Unable to reorder member.' };
    }
    reordered.splice(swapIndex, 0, moved);

    await Promise.all(
      reordered.map((doc, idx) =>
        TeamMember.findByIdAndUpdate(doc._id, { $set: { order: idx + 1 } })
      )
    );

    revalidateTeamPaths();
    return { success: true, message: 'Display order updated.' };
  } catch {
    return { success: false, message: 'Failed to reorder team members.' };
  }
}

export async function deleteTeamMemberAction(
  memberId: string
): Promise<{ success: boolean; message: string }> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(memberId);
  if (!validId.success) {
    return { success: false, message: 'Invalid team member ID.' };
  }

  try {
    await connectDB();
    const deleted = await TeamMember.findByIdAndDelete(validId.data);

    if (!deleted) {
      return { success: false, message: 'Team member not found.' };
    }

    if (deleted.photo?.publicId) {
      await cleanupReplacedImages(
        {
          url: deleted.photo.url ?? '',
          publicId: deleted.photo.publicId,
        },
        null
      );
    }

    revalidateTeamPaths();
    return {
      success: true,
      message: `${deleted.fullName} removed from the team.`,
    };
  } catch {
    return {
      success: false,
      message: 'Failed to delete team member.',
    };
  }
}

