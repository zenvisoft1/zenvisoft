import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { connectDB } from '@/lib/db';
import { Project, type IProject, type ProjectStatus } from '@/models/Project';
import type { ImageAsset, SeoMeta } from '@/types';

export interface ProjectMetricDTO {
  label: string;
  value: string;
}

export interface ProjectTestimonialDTO {
  quote: string;
  authorName: string;
  authorRole: string;
}

export interface PublicProjectDTO {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  problem: string;
  solution: string;
  result: string;
  metrics: ProjectMetricDTO[];
  category: string;
  industry: string;
  clientName: string;
  clientCountry: string;
  duration: string;
  year: number;
  myRole: string;
  techStack: string[];
  tags: string[];
  coverImage: ImageAsset;
  gallery: ImageAsset[];
  liveUrl: string;
  testimonial: ProjectTestimonialDTO | null;
  featured: boolean;
  status: ProjectStatus;
  order: number;
  seo: SeoMeta;
  createdAt: string;
  updatedAt: string;
}

export interface AdminProjectDTO extends Omit<PublicProjectDTO, 'testimonial'> {
  testimonial: ProjectTestimonialDTO;
}

/**
 * Lightweight inline SVG blur placeholder for next/image (`placeholder="blur"`).
 */
export const PROJECT_BLUR_DATA_URL =
  'data:image/svg+xml;base64,' +
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="28" viewBox="0 0 40 28"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#01163B"/><stop offset="55%" stop-color="#0a2862"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs><rect width="40" height="28" fill="url(#g)" fill-opacity="0.22"/></svg>`
  ).toString('base64');

function normalizeAsset(raw: unknown): ImageAsset {
  if (typeof raw === 'string') {
    return { url: raw.trim(), publicId: '' };
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as Partial<ImageAsset>;
    return {
      url: typeof obj.url === 'string' ? obj.url.trim() : '',
      publicId: typeof obj.publicId === 'string' ? obj.publicId.trim() : '',
    };
  }
  return { url: '', publicId: '' };
}

function normalizeGallery(raw: unknown): ImageAsset[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => normalizeAsset(item))
    .filter((asset) => asset.url.length > 0);
}

type LeanProjectDoc = Partial<IProject> & { _id: unknown };

function serializeProjectDoc(doc: LeanProjectDoc): AdminProjectDTO {
  const coverImage = normalizeAsset(doc.coverImage?.url ? doc.coverImage : doc.thumbnail);
  const shortDescription = (doc.shortDescription ?? doc.summary ?? '').trim();
  const problem = (doc.problem ?? doc.challenge ?? '').trim();
  const metrics = (doc.metrics?.length ? doc.metrics : doc.results ?? []).map(
    (m) => ({
      label: m.label ?? '',
      value: m.value ?? '',
    })
  );
  const featured = Boolean(doc.featured ?? doc.isFeatured);
  const status: ProjectStatus =
    doc.status === 'published' || (doc.status !== 'draft' && doc.isPublished)
      ? 'published'
      : 'draft';

  return {
    id: String(doc._id),
    title: doc.title ?? '',
    slug: doc.slug ?? '',
    shortDescription,
    problem,
    solution: (doc.solution ?? '').trim(),
    result: (doc.result ?? '').trim(),
    metrics,
    category: doc.category?.trim() || 'SaaS',
    industry: (doc.industry ?? '').trim(),
    clientName: (doc.clientName ?? '').trim(),
    clientCountry: (doc.clientCountry ?? '').trim(),
    duration: (doc.duration ?? '').trim(),
    year:
      typeof doc.year === 'number' && Number.isFinite(doc.year)
        ? doc.year
        : new Date().getFullYear(),
    myRole: (doc.myRole ?? '').trim(),
    techStack: Array.isArray(doc.techStack)
      ? doc.techStack.map((t) => String(t).trim()).filter(Boolean)
      : [],
    tags: Array.isArray(doc.tags)
      ? doc.tags.map((t) => String(t).trim()).filter(Boolean)
      : [],
    coverImage,
    gallery: normalizeGallery(doc.gallery),
    liveUrl: (doc.liveUrl ?? '').trim(),
    testimonial: {
      quote: (doc.testimonial?.quote ?? '').trim(),
      authorName: (doc.testimonial?.authorName ?? '').trim(),
      authorRole: (doc.testimonial?.authorRole ?? '').trim(),
    },
    featured,
    status,
    order: typeof doc.order === 'number' ? doc.order : 0,
    seo: {
      title: (doc.seo?.title ?? '').trim(),
      description: (doc.seo?.description ?? '').trim(),
    },
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

function toPublicProjectDTO(admin: AdminProjectDTO): PublicProjectDTO {
  const hasQuote = Boolean(admin.testimonial.quote);
  return {
    id: admin.id,
    title: admin.title,
    slug: admin.slug,
    shortDescription: admin.shortDescription,
    problem: admin.problem,
    solution: admin.solution,
    result: admin.result,
    metrics: admin.metrics,
    category: admin.category,
    industry: admin.industry,
    clientName: admin.clientName,
    clientCountry: admin.clientCountry,
    duration: admin.duration,
    year: admin.year,
    myRole: admin.myRole,
    techStack: admin.techStack,
    tags: admin.tags,
    coverImage: { url: admin.coverImage.url, publicId: '' },
    gallery: admin.gallery.map((g) => ({ url: g.url, publicId: '' })),
    liveUrl: admin.liveUrl,
    testimonial: hasQuote ? admin.testimonial : null,
    featured: admin.featured,
    status: admin.status,
    order: admin.order,
    seo: admin.seo,
    createdAt: admin.createdAt,
    updatedAt: admin.updatedAt,
  };
}

const fetchPublishedProjectsCached = unstable_cache(
  async (): Promise<PublicProjectDTO[]> => {
    try {
      await connectDB();
      const docs = await Project.find({
        $or: [
          { status: 'published' },
          { status: { $exists: false }, isPublished: true },
        ],
      })
        .sort({ featured: -1, isFeatured: -1, order: 1, createdAt: -1 })
        .lean();

      return docs.map((d) => toPublicProjectDTO(serializeProjectDoc(d)));
    } catch (error) {
      console.warn(
        '[getPublishedProjects]: Returning empty list.',
        error instanceof Error ? error.message : 'Unknown error'
      );
      return [];
    }
  },
  ['published-projects-list'],
  { tags: ['projects'], revalidate: 3600 }
);

export const getCachedPublishedProjects = cache(async () =>
  fetchPublishedProjectsCached()
);

const fetchProjectBySlugCached = unstable_cache(
  async (normalizedSlug: string): Promise<PublicProjectDTO | null> => {
    if (!normalizedSlug) return null;

    try {
      await connectDB();
      const doc = await Project.findOne({
        slug: normalizedSlug,
        $or: [
          { status: 'published' },
          { status: { $exists: false }, isPublished: true },
        ],
      }).lean();

      if (!doc) return null;
      return toPublicProjectDTO(serializeProjectDoc(doc));
    } catch (error) {
      console.warn(
        `[getProjectBySlug]: Failed to load "${normalizedSlug}".`,
        error instanceof Error ? error.message : 'Unknown error'
      );
      return null;
    }
  },
  ['project-by-slug'],
  { tags: ['projects'], revalidate: 3600 }
);

export const getCachedProjectBySlug = cache(
  async (slug: string): Promise<PublicProjectDTO | null> => {
    const normalized = slug?.trim().toLowerCase();
    if (!normalized) return null;
    return fetchProjectBySlugCached(normalized);
  }
);

export const getAllProjectsForAdmin = cache(
  async (): Promise<AdminProjectDTO[]> => {
    await connectDB();
    const docs = await Project.find()
      .sort({ featured: -1, order: 1, createdAt: -1 })
      .lean();
    return docs.map((d) => serializeProjectDoc(d));
  }
);

export const getProjectByIdForAdmin = cache(
  async (id: string): Promise<AdminProjectDTO | null> => {
    if (!/^[0-9a-fA-F]{24}$/.test(id)) return null;
    await connectDB();
    const doc = await Project.findById(id).lean();
    return doc ? serializeProjectDoc(doc) : null;
  }
);

