'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { deleteImage } from '@/lib/cloudinary';
import { connectDB } from '@/lib/db';
import { cleanupReplacedImages } from '@/lib/media';
import { parseSerializedImage } from '@/lib/media-constants';
import { createReviewSchema, objectIdSchema } from '@/lib/validations';
import { Review } from '@/models/Review';

export interface ReviewActionResult {
  success: boolean;
  message: string;
  id?: string;
  fieldErrors?: Record<string, string[]>;
}

const moveDirectionSchema = z.enum(['up', 'down']);

function revalidateReviewRoutes(): void {
  revalidatePath('/dashboard/reviews');
  revalidatePath('/reviews');
  revalidatePath('/');
  revalidatePath('/work', 'layout');
  revalidatePath('/projects', 'layout');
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

function parseBoolField(value: unknown): boolean {
  return value === true || value === 'true' || value === 'on' || value === '1';
}

function normalizeReviewInput(
  raw: unknown,
  fallbackOrder?: number
): Record<string, unknown> {
  if (raw instanceof FormData) {
    const orderEntry = raw.get('order');
    const orderStr =
      typeof orderEntry === 'string' ? orderEntry.trim() : '';
    const projectEntry = String(raw.get('project') ?? '').trim();

    return {
      clientName: String(raw.get('clientName') ?? '').trim(),
      clientRole: String(raw.get('clientRole') ?? '').trim(),
      company: String(raw.get('company') ?? '').trim(),
      country: String(raw.get('country') ?? '').trim(),
      avatar: parseSerializedImage(raw.get('avatar')) ?? {
        url: '',
        publicId: '',
      },
      rating: raw.get('rating') ?? 5,
      message: String(raw.get('message') ?? '').trim(),
      project: projectEntry || null,
      source: String(raw.get('source') ?? 'direct').trim(),
      sourceUrl: String(raw.get('sourceUrl') ?? '').trim(),
      hasClientPermission: parseBoolField(raw.get('hasClientPermission')),
      isFeatured: parseBoolField(raw.get('isFeatured')),
      order:
        orderStr === '' && fallbackOrder !== undefined
          ? fallbackOrder
          : orderStr,
      isVisible: parseBoolField(raw.get('isVisible')),
    };
  }

  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    const hasExplicitOrder =
      obj.order !== undefined && obj.order !== null && obj.order !== '';
    const projectVal =
      typeof obj.project === 'string' ? obj.project.trim() || null : obj.project ?? null;

    return {
      ...obj,
      project: projectVal,
      avatar:
        obj.avatar && typeof obj.avatar === 'object'
          ? obj.avatar
          : { url: '', publicId: '' },
      order: hasExplicitOrder ? obj.order : (fallbackOrder ?? 0),
    };
  }

  return {};
}

export async function createReview(
  input: unknown
): Promise<ReviewActionResult> {
  await requireAdmin();

  try {
    await connectDB();

    const highestDoc = await Review.findOne()
      .sort({ order: -1 })
      .select('order')
      .lean();
    const nextOrder = (highestDoc?.order ?? 0) + 1;

    const normalized = normalizeReviewInput(input, nextOrder);
    const parsed = createReviewSchema.safeParse(normalized);

    if (!parsed.success) {
      return {
        success: false,
        message:
          parsed.error.issues[0]?.message ||
          'Please review the highlighted fields and try again.',
        fieldErrors: collectFieldErrors(parsed.error.issues),
      };
    }

    // Explicit server-side permission guard
    if (parsed.data.isVisible && !parsed.data.hasClientPermission) {
      return {
        success: false,
        message:
          "Client permission is required before publishing this review.",
        fieldErrors: {
          isVisible: [
            "You must confirm the client's permission before making this review visible.",
          ],
        },
      };
    }

    const created = await Review.create(parsed.data);
    revalidateReviewRoutes();

    return {
      success: true,
      message: `Review from ${parsed.data.clientName} added.`,
      id: String(created._id),
    };
  } catch (error) {
    console.error(
      '[createReview]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message: 'Unable to save review right now. Please try again.',
    };
  }
}

export async function updateReview(
  id: string,
  input: unknown
): Promise<ReviewActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid review identifier.',
    };
  }

  const normalized = normalizeReviewInput(input);
  const parsed = createReviewSchema.safeParse(normalized);

  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ||
        'Please review the highlighted fields and try again.',
      fieldErrors: collectFieldErrors(parsed.error.issues),
    };
  }

  if (parsed.data.isVisible && !parsed.data.hasClientPermission) {
    return {
      success: false,
      message:
        "Client permission is required before publishing this review.",
      fieldErrors: {
        isVisible: [
          "You must confirm the client's permission before making this review visible.",
        ],
      },
    };
  }

  try {
    await connectDB();
    const existing = await Review.findById(validId.data);

    if (!existing) {
      return {
        success: false,
        message: 'Review not found.',
      };
    }

    const previousAvatar = existing.avatar
      ? {
          url: existing.avatar.url ?? '',
          publicId: existing.avatar.publicId ?? '',
        }
      : null;

    existing.clientName = parsed.data.clientName;
    existing.clientRole = parsed.data.clientRole;
    existing.company = parsed.data.company;
    existing.country = parsed.data.country;
    existing.avatar = parsed.data.avatar;
    existing.rating = parsed.data.rating;
    existing.message = parsed.data.message;
    existing.set('project', parsed.data.project ?? null);
    existing.source = parsed.data.source;
    existing.sourceUrl = parsed.data.sourceUrl;
    existing.hasClientPermission = parsed.data.hasClientPermission;
    existing.isFeatured = parsed.data.isFeatured;
    existing.order = parsed.data.order;
    existing.isVisible = parsed.data.hasClientPermission
      ? parsed.data.isVisible
      : false;

    await existing.save();

    // Cleanup replaced or removed Cloudinary avatar (strictly zenvisoft/*)
    await cleanupReplacedImages(previousAvatar, parsed.data.avatar);

    revalidateReviewRoutes();

    return {
      success: true,
      message: `Review from ${parsed.data.clientName} updated.`,
      id: String(existing._id),
    };
  } catch (error) {
    console.error(
      '[updateReview]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message: 'Unable to update review right now. Please try again.',
    };
  }
}

export async function deleteReview(id: string): Promise<ReviewActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid review identifier.',
    };
  }

  try {
    await connectDB();
    const deleted = await Review.findByIdAndDelete(validId.data);

    if (!deleted) {
      return {
        success: false,
        message: 'Review not found.',
      };
    }

    const publicId = deleted.avatar?.publicId?.trim() ?? '';
    if (publicId.startsWith('zenvisoft/') && !publicId.includes('..')) {
      await deleteImage(publicId).catch(() => undefined);
    }

    revalidateReviewRoutes();

    return {
      success: true,
      message: `Review from ${deleted.clientName} deleted.`,
      id: validId.data,
    };
  } catch (error) {
    console.error(
      '[deleteReview]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message: 'Unable to delete review right now.',
    };
  }
}

export async function toggleReviewVisibility(
  id: string
): Promise<ReviewActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid review identifier.',
    };
  }

  try {
    await connectDB();
    const review = await Review.findById(validId.data);

    if (!review) {
      return {
        success: false,
        message: 'Review not found.',
      };
    }

    if (!review.isVisible && !review.hasClientPermission) {
      return {
        success: false,
        message:
          "Cannot make this review visible until client permission is confirmed.",
      };
    }

    review.isVisible = !review.isVisible;
    await review.save();

    revalidateReviewRoutes();

    return {
      success: true,
      message: review.isVisible
        ? `Review from ${review.clientName} is now visible.`
        : `Review from ${review.clientName} is now hidden.`,
      id: String(review._id),
    };
  } catch {
    return {
      success: false,
      message: 'Unable to toggle visibility right now.',
    };
  }
}

export async function toggleReviewFeatured(
  id: string
): Promise<ReviewActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid review identifier.',
    };
  }

  try {
    await connectDB();
    const review = await Review.findById(validId.data);

    if (!review) {
      return {
        success: false,
        message: 'Review not found.',
      };
    }

    review.isFeatured = !review.isFeatured;
    await review.save();

    revalidateReviewRoutes();

    return {
      success: true,
      message: review.isFeatured
        ? `Review from ${review.clientName} featured on the home page.`
        : `Review from ${review.clientName} removed from home page featured list.`,
      id: String(review._id),
    };
  } catch {
    return {
      success: false,
      message: 'Unable to toggle featured status right now.',
    };
  }
}

export async function moveReview(
  id: string,
  direction: 'up' | 'down'
): Promise<ReviewActionResult> {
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
    const reviews = await Review.find().sort({ order: 1, createdAt: 1 });
    const index = reviews.findIndex((doc) => String(doc._id) === validId.data);

    if (index === -1) {
      return {
        success: false,
        message: 'Review not found.',
      };
    }

    const neighbourIndex =
      validDirection.data === 'up' ? index - 1 : index + 1;

    if (neighbourIndex < 0 || neighbourIndex >= reviews.length) {
      return {
        success: true,
        message: 'Already at the edge of the list.',
        id: validId.data,
      };
    }

    const current = reviews[index]!;
    const neighbour = reviews[neighbourIndex]!;

    if (current.order !== neighbour.order) {
      const tempOrder = current.order;
      current.order = neighbour.order;
      neighbour.order = tempOrder;
      await Promise.all([current.save(), neighbour.save()]);
    } else {
      const reordered = [...reviews];
      reordered.splice(index, 1);
      reordered.splice(neighbourIndex, 0, current);
      await Promise.all(
        reordered.map((doc, idx) =>
          Review.findByIdAndUpdate(doc._id, { $set: { order: idx + 1 } })
        )
      );
    }

    revalidateReviewRoutes();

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

