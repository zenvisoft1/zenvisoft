import { cache } from 'react';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { deriveTeamInitials } from '@/lib/team-themes';
import { Project } from '@/models/Project';
import { Review, type IReview } from '@/models/Review';
import type { ImageAsset, ReviewSource } from '@/types';

/**
 * Full serializable DTO used strictly inside `/dashboard/reviews` (never exposed publicly).
 */
export interface AdminReviewDTO {
  id: string;
  clientName: string;
  clientRole: string;
  company: string;
  country: string;
  initials: string;
  avatar: ImageAsset;
  rating: number;
  message: string;
  projectId: string | null;
  projectTitle: string;
  source: ReviewSource;
  sourceUrl: string;
  hasClientPermission: boolean;
  isFeatured: boolean;
  order: number;
  isVisible: boolean;
}

/**
 * Sanitized public DTO containing ONLY fields safe for public testimonial rendering.
 * Never includes `hasClientPermission`, `order`, `isVisible`, `avatar.publicId`, `createdAt`, or `updatedAt`.
 */
export interface PublicReviewDTO {
  id: string;
  clientName: string;
  clientRole: string;
  company: string;
  country: string;
  initials: string;
  avatarUrl: string;
  rating: number;
  message: string;
  source: ReviewSource;
  sourceUrl: string;
  isFeatured: boolean;
  projectId: string | null;
}

export interface ProjectSelectOption {
  id: string;
  title: string;
  slug: string;
}

export interface ReviewStatsDTO {
  averageRating: number;
  count: number;
}

function serializeAdminReview(
  doc: Partial<IReview> & { _id: unknown },
  projectTitleMap: Map<string, string>
): AdminReviewDTO {
  const clientName = doc.clientName?.trim() || '';
  const projectId = doc.project ? String(doc.project) : null;

  return {
    id: String(doc._id),
    clientName,
    clientRole: doc.clientRole?.trim() || '',
    company: doc.company?.trim() || '',
    country: doc.country?.trim() || '',
    initials: deriveTeamInitials(clientName),
    avatar: {
      url: typeof doc.avatar?.url === 'string' ? doc.avatar.url.trim() : '',
      publicId:
        typeof doc.avatar?.publicId === 'string'
          ? doc.avatar.publicId.trim()
          : '',
    },
    rating: typeof doc.rating === 'number' ? doc.rating : 5,
    message: doc.message?.trim() || '',
    projectId,
    projectTitle: projectId ? (projectTitleMap.get(projectId) ?? '') : '',
    source: doc.source ?? 'direct',
    sourceUrl: doc.sourceUrl?.trim() || '',
    hasClientPermission: Boolean(doc.hasClientPermission),
    isFeatured: Boolean(doc.isFeatured),
    order: typeof doc.order === 'number' ? doc.order : 0,
    isVisible: Boolean(doc.isVisible),
  };
}

function serializePublicReview(
  doc: Partial<IReview> & { _id: unknown }
): PublicReviewDTO {
  const clientName = doc.clientName?.trim() || '';

  return {
    id: String(doc._id),
    clientName,
    clientRole: doc.clientRole?.trim() || '',
    company: doc.company?.trim() || '',
    country: doc.country?.trim() || '',
    initials: deriveTeamInitials(clientName),
    avatarUrl:
      typeof doc.avatar?.url === 'string' ? doc.avatar.url.trim() : '',
    rating: typeof doc.rating === 'number' ? doc.rating : 5,
    message: doc.message?.trim() || '',
    source: doc.source ?? 'direct',
    sourceUrl: doc.sourceUrl?.trim() || '',
    isFeatured: Boolean(doc.isFeatured),
    projectId: doc.project ? String(doc.project) : null,
  };
}

export const getAllReviewsForAdmin = cache(
  async (): Promise<AdminReviewDTO[]> => {
    await connectDB();
    const [reviewDocs, projectDocs] = await Promise.all([
      Review.find().sort({ order: 1, createdAt: 1 }).lean(),
      Project.find().select('title').lean(),
    ]);

    const projectTitleMap = new Map<string, string>();
    for (const p of projectDocs) {
      projectTitleMap.set(String(p._id), p.title);
    }

    return reviewDocs.map((doc) => serializeAdminReview(doc, projectTitleMap));
  }
);

export const getReviewById = cache(
  async (id: string): Promise<AdminReviewDTO | null> => {
    const trimmed = id?.trim();
    if (!trimmed || !mongoose.isValidObjectId(trimmed)) {
      return null;
    }

    await connectDB();
    const doc = await Review.findById(trimmed).lean();
    if (!doc) return null;

    const projectTitleMap = new Map<string, string>();
    if (doc.project) {
      const proj = await Project.findById(doc.project).select('title').lean();
      if (proj) {
        projectTitleMap.set(String(proj._id), proj.title);
      }
    }

    return serializeAdminReview(doc, projectTitleMap);
  }
);

export const getProjectOptionsForReviews = cache(
  async (): Promise<ProjectSelectOption[]> => {
    try {
      await connectDB();
      const docs = await Project.find()
        .select('title slug')
        .sort({ order: 1, title: 1 })
        .lean();
      return docs.map((d) => ({
        id: String(d._id),
        title: d.title,
        slug: d.slug,
      }));
    } catch {
      return [];
    }
  }
);

const queryVisibleReviewsCached = cache(
  async (featuredOnly: boolean, limit: number): Promise<PublicReviewDTO[]> => {
    try {
      await connectDB();
      const filter: Record<string, unknown> = {
        isVisible: true,
        hasClientPermission: true,
      };
      if (featuredOnly) {
        filter.isFeatured = true;
      }

      let query = Review.find(filter).sort({ order: 1, createdAt: 1 });
      if (limit > 0) {
        query = query.limit(limit);
      }

      const docs = await query.lean();
      return docs.map((doc) => serializePublicReview(doc));
    } catch (error) {
      console.warn(
        '[getVisibleReviews]: Returning empty list.',
        error instanceof Error ? error.message : 'Unknown error'
      );
      return [];
    }
  }
);

export async function getVisibleReviews(options?: {
  limit?: number;
  featuredOnly?: boolean;
}): Promise<PublicReviewDTO[]> {
  const featuredOnly = Boolean(options?.featuredOnly);
  const limit =
    typeof options?.limit === 'number' && options.limit > 0
      ? Math.floor(options.limit)
      : 0;
  return queryVisibleReviewsCached(featuredOnly, limit);
}

export const getReviewsForProject = cache(
  async (projectId: string): Promise<PublicReviewDTO[]> => {
    const trimmed = projectId?.trim();
    if (!trimmed || !mongoose.isValidObjectId(trimmed)) {
      return [];
    }

    try {
      await connectDB();
      const docs = await Review.find({
        project: trimmed,
        isVisible: true,
        hasClientPermission: true,
      })
        .sort({ order: 1, createdAt: 1 })
        .lean();

      return docs.map((doc) => serializePublicReview(doc));
    } catch {
      return [];
    }
  }
);

export const getReviewStats = cache(async (): Promise<ReviewStatsDTO> => {
  try {
    await connectDB();
    const result = await Review.aggregate<{
      avgRating: number;
      totalCount: number;
    }>([
      {
        $match: {
          isVisible: true,
          hasClientPermission: true,
        },
      },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          totalCount: { $sum: 1 },
        },
      },
    ]);

    const stats = result[0];
    if (!stats || stats.totalCount === 0) {
      return { averageRating: 0, count: 0 };
    }

    return {
      averageRating: Math.round(stats.avgRating * 10) / 10,
      count: stats.totalCount,
    };
  } catch {
    return { averageRating: 0, count: 0 };
  }
});

