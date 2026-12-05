'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { deleteImage } from '@/lib/cloudinary';
import { connectDB } from '@/lib/db';
import {
  type AdminProjectDTO,
  type PublicProjectDTO,
  getAllProjectsForAdmin,
  getCachedProjectBySlug,
  getCachedPublishedProjects,
} from '@/lib/data/projects';
import { cleanupReplacedImages } from '@/lib/media';
import { generateUniqueSlug, slugify } from '@/lib/slugify';
import {
  createProjectSchema,
  getPublishMissingFieldErrors,
  updateProjectSchema,
} from '@/lib/validations/project';
import { objectIdSchema } from '@/lib/validations/common';
import { Project } from '@/models/Project';

export interface ProjectActionResult {
  success: boolean;
  error?: string;
  message?: string;
  id?: string;
  fieldErrors?: Record<string, string[]>;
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

function revalidateProjectCache(slug?: string, previousSlug?: string): void {
  revalidateTag('projects', 'max');
  revalidatePath('/');
  revalidatePath('/case-studies');
  revalidatePath('/case-studies/[slug]', 'page');
  if (slug) {
    revalidatePath(`/case-studies/${slug}`);
  }
  if (previousSlug && previousSlug !== slug) {
    revalidatePath(`/case-studies/${previousSlug}`);
  }
  revalidatePath('/projects');
  revalidatePath('/dashboard/projects');
  revalidatePath('/dashboard');
  revalidatePath('/sitemap.xml');
}

function isDuplicateKeyError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: unknown }).code;
  return code === 11000;
}

function splitDelimitedList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function parseBool(val: unknown): boolean {
  return val === true || val === 'true' || val === 'on' || val === '1';
}

function normalizeProjectInput(
  raw: unknown,
  fallbackOrder?: number
): Record<string, unknown> {
  if (raw instanceof FormData) {
    let metrics: unknown[] = [];
    const metricsRaw = raw.get('metrics');
    if (typeof metricsRaw === 'string' && metricsRaw.trim()) {
      try {
        metrics = JSON.parse(metricsRaw) as unknown[];
      } catch {
        metrics = [];
      }
    }

    let gallery: unknown[] = [];
    const galleryRaw = raw.get('gallery');
    if (typeof galleryRaw === 'string' && galleryRaw.trim()) {
      try {
        gallery = JSON.parse(galleryRaw) as unknown[];
      } catch {
        gallery = [];
      }
    }

    let coverImage: unknown = { url: '', publicId: '' };
    const coverRaw = raw.get('coverImage');
    if (typeof coverRaw === 'string' && coverRaw.trim()) {
      try {
        coverImage = JSON.parse(coverRaw);
      } catch {
        coverImage = { url: coverRaw.trim(), publicId: '' };
      }
    }

    return {
      title: String(raw.get('title') ?? '').trim(),
      slug: String(raw.get('slug') ?? '').trim(),
      shortDescription: String(raw.get('shortDescription') ?? '').trim(),
      problem: String(raw.get('problem') ?? '').trim(),
      solution: String(raw.get('solution') ?? '').trim(),
      result: String(raw.get('result') ?? '').trim(),
      metrics,
      category: String(raw.get('category') ?? 'SaaS').trim(),
      industry: String(raw.get('industry') ?? '').trim(),
      clientName: String(raw.get('clientName') ?? '').trim(),
      clientCountry: String(raw.get('clientCountry') ?? '').trim(),
      duration: String(raw.get('duration') ?? '').trim(),
      year: raw.get('year') ?? new Date().getFullYear(),
      myRole: String(raw.get('myRole') ?? '').trim(),
      techStack: splitDelimitedList(raw.get('techStack')),
      tags: splitDelimitedList(raw.get('tags')),
      coverImage,
      gallery,
      liveUrl: String(raw.get('liveUrl') ?? '').trim(),
      testimonial: {
        quote: String(raw.get('testimonialQuote') ?? '').trim(),
        authorName: String(raw.get('testimonialAuthorName') ?? '').trim(),
        authorRole: String(raw.get('testimonialAuthorRole') ?? '').trim(),
      },
      featured: parseBool(raw.get('featured')),
      status: String(raw.get('status') ?? 'draft').trim(),
      order: raw.get('order') ?? fallbackOrder ?? 0,
      seo: {
        title: String(raw.get('seoTitle') ?? '').trim(),
        description: String(raw.get('seoDescription') ?? '').trim(),
      },
    };
  }

  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    const normalizedGallery = Array.isArray(obj.gallery)
      ? obj.gallery.map((g) =>
          typeof g === 'string' ? { url: g, publicId: '' } : g
        )
      : [];

    const normalizedCover =
      typeof obj.coverImage === 'string'
        ? { url: obj.coverImage, publicId: '' }
        : obj.coverImage && typeof obj.coverImage === 'object'
          ? obj.coverImage
          : { url: '', publicId: '' };

    return {
      ...obj,
      coverImage: normalizedCover,
      gallery: normalizedGallery,
      techStack: splitDelimitedList(obj.techStack),
      tags: splitDelimitedList(obj.tags),
      order:
        obj.order !== undefined && obj.order !== null && obj.order !== ''
          ? obj.order
          : (fallbackOrder ?? 0),
    };
  }

  return {};
}

export async function getProjects(): Promise<AdminProjectDTO[]> {
  await requireAdmin();
  try {
    return await getAllProjectsForAdmin();
  } catch (error) {
    console.error(
      '[getProjects]: Failed.',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return [];
  }
}

export async function getPublishedProjects(): Promise<PublicProjectDTO[]> {
  return getCachedPublishedProjects();
}

export async function getProjectBySlug(
  slug: string
): Promise<PublicProjectDTO | null> {
  return getCachedProjectBySlug(slug);
}

export async function createProject(
  input: unknown
): Promise<ProjectActionResult> {
  await requireAdmin();

  try {
    await connectDB();

    const highestDoc = await Project.findOne()
      .sort({ order: -1 })
      .select('order')
      .lean();
    const nextOrder = (highestDoc?.order ?? 0) + 1;

    const normalized = normalizeProjectInput(input, nextOrder);
    // Auto-generate slug from title if empty before validation
    if (!String(normalized.slug ?? '').trim() && String(normalized.title ?? '').trim()) {
      normalized.slug = await generateUniqueSlug(
        Project,
        String(normalized.title)
      );
    } else if (String(normalized.slug ?? '').trim()) {
      normalized.slug = slugify(String(normalized.slug));
    }

    const parsed = createProjectSchema.safeParse(normalized);
    if (!parsed.success) {
      const msg =
        parsed.error.issues[0]?.message ||
        'Please review the highlighted fields before saving.';
      return {
        success: false,
        error: msg,
        message: msg,
        fieldErrors: collectFieldErrors(parsed.error.issues),
      };
    }

    const finalSlug =
      parsed.data.slug || (await generateUniqueSlug(Project, parsed.data.title));

    const duplicate = await Project.exists({ slug: finalSlug });
    if (duplicate) {
      const msg =
        'A case study with this slug already exists. Please choose a unique slug.';
      return {
        success: false,
        error: msg,
        message: msg,
        fieldErrors: { slug: ['This slug is already in use.'] },
      };
    }

    const isPublished = parsed.data.status === 'published';

    const created = await Project.create({
      ...parsed.data,
      slug: finalSlug,
      // Keep legacy compatibility fields synced
      summary: parsed.data.shortDescription,
      challenge: parsed.data.problem,
      results: parsed.data.metrics,
      thumbnail: parsed.data.coverImage,
      isFeatured: parsed.data.featured,
      isPublished,
    });

    revalidateProjectCache(finalSlug);

    return {
      success: true,
      message: `Case study "${parsed.data.title}" created.`,
      id: String(created._id),
    };
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      const msg =
        'A case study with this slug already exists. Please choose a unique slug.';
      return {
        success: false,
        error: msg,
        message: msg,
        fieldErrors: { slug: ['This slug is already in use.'] },
      };
    }
    console.error(
      '[createProject]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    const msg = 'Unable to create project right now. Please try again.';
    return {
      success: false,
      error: msg,
      message: msg,
    };
  }
}

export async function updateProject(
  id: string,
  input: unknown
): Promise<ProjectActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      error: 'Invalid project identifier.',
      message: 'Invalid project identifier.',
    };
  }

  try {
    await connectDB();

    const existing = await Project.findById(validId.data);
    if (!existing) {
      return {
        success: false,
        error: 'Project not found.',
        message: 'Project not found.',
      };
    }

    const normalized = normalizeProjectInput(input, existing.order ?? 0);
    if (!String(normalized.slug ?? '').trim() && String(normalized.title ?? '').trim()) {
      normalized.slug = await generateUniqueSlug(
        Project,
        String(normalized.title),
        { excludeId: existing._id }
      );
    } else if (String(normalized.slug ?? '').trim()) {
      normalized.slug = slugify(String(normalized.slug));
    }

    const parsed = updateProjectSchema.safeParse(normalized);
    if (!parsed.success) {
      const msg =
        parsed.error.issues[0]?.message ||
        'Please review the highlighted fields before saving.';
      return {
        success: false,
        error: msg,
        message: msg,
        fieldErrors: collectFieldErrors(parsed.error.issues),
      };
    }

    const finalSlug =
      parsed.data.slug ||
      (await generateUniqueSlug(Project, parsed.data.title, {
        excludeId: existing._id,
      }));

    const duplicate = await Project.exists({
      slug: finalSlug,
      _id: { $ne: existing._id },
    });
    if (duplicate) {
      const msg =
        'Another case study already uses this slug. Please choose a unique slug.';
      return {
        success: false,
        error: msg,
        message: msg,
        fieldErrors: { slug: ['This slug is already in use.'] },
      };
    }

    const previousSlug = existing.slug;
    const oldAssets = [
      existing.coverImage?.url ? existing.coverImage : existing.thumbnail,
      ...(existing.gallery ?? []),
    ];
    const newAssets = [parsed.data.coverImage, ...parsed.data.gallery];
    const isPublished = parsed.data.status === 'published';

    existing.title = parsed.data.title;
    existing.slug = finalSlug;
    existing.shortDescription = parsed.data.shortDescription;
    existing.problem = parsed.data.problem;
    existing.solution = parsed.data.solution;
    existing.result = parsed.data.result;
    existing.metrics = parsed.data.metrics;
    existing.category = parsed.data.category;
    existing.industry = parsed.data.industry;
    existing.clientName = parsed.data.clientName;
    existing.clientCountry = parsed.data.clientCountry;
    existing.duration = parsed.data.duration;
    existing.year = parsed.data.year;
    existing.myRole = parsed.data.myRole;
    existing.techStack = parsed.data.techStack;
    existing.tags = parsed.data.tags;
    existing.coverImage = parsed.data.coverImage;
    existing.gallery = parsed.data.gallery;
    existing.liveUrl = parsed.data.liveUrl;
    existing.testimonial = parsed.data.testimonial;
    existing.featured = parsed.data.featured;
    existing.status = parsed.data.status;
    existing.order = parsed.data.order;
    existing.seo = parsed.data.seo;

    // Legacy synced fields
    existing.summary = parsed.data.shortDescription;
    existing.challenge = parsed.data.problem;
    existing.results = parsed.data.metrics;
    existing.thumbnail = parsed.data.coverImage;
    existing.isFeatured = parsed.data.featured;
    existing.isPublished = isPublished;

    await existing.save();

    await cleanupReplacedImages(oldAssets, newAssets);
    revalidateProjectCache(finalSlug, previousSlug);

    return {
      success: true,
      message: `Case study "${parsed.data.title}" updated.`,
      id: String(existing._id),
    };
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      const msg =
        'Another case study already uses this slug. Please choose a unique slug.';
      return {
        success: false,
        error: msg,
        message: msg,
        fieldErrors: { slug: ['This slug is already in use.'] },
      };
    }
    console.error(
      '[updateProject]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    const msg = 'Unable to update project right now. Please try again.';
    return {
      success: false,
      error: msg,
      message: msg,
    };
  }
}

export async function deleteProject(id: string): Promise<ProjectActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      error: 'Invalid project identifier.',
      message: 'Invalid project identifier.',
    };
  }

  try {
    await connectDB();
    const deleted = await Project.findByIdAndDelete(validId.data);

    if (!deleted) {
      return {
        success: false,
        error: 'Project not found.',
        message: 'Project not found.',
      };
    }

    const publicIds = [
      deleted.coverImage?.publicId,
      deleted.thumbnail?.publicId,
      ...(deleted.gallery ?? []).map((g) => g?.publicId),
    ].filter(
      (pid): pid is string =>
        typeof pid === 'string' &&
        pid.trim().startsWith('zenvisoft/') &&
        !pid.includes('..')
    );

    if (publicIds.length > 0) {
      await Promise.allSettled(publicIds.map((pid) => deleteImage(pid)));
    }

    revalidateProjectCache(deleted.slug);

    return {
      success: true,
      message: `Case study "${deleted.title}" deleted.`,
      id: validId.data,
    };
  } catch (error) {
    console.error(
      '[deleteProject]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      error: 'Unable to delete project right now.',
      message: 'Unable to delete project right now.',
    };
  }
}

export async function togglePublish(id: string): Promise<ProjectActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      error: 'Invalid project identifier.',
      message: 'Invalid project identifier.',
    };
  }

  try {
    await connectDB();
    const project = await Project.findById(validId.data);

    if (!project) {
      return {
        success: false,
        error: 'Project not found.',
        message: 'Project not found.',
      };
    }

    const currentlyPublished =
      project.status === 'published' ||
      (project.status !== 'draft' && project.isPublished);

    if (!currentlyPublished) {
      const missingErrors = getPublishMissingFieldErrors({
        title: project.title,
        slug: project.slug,
        shortDescription: project.shortDescription || project.summary,
        problem: project.problem || project.challenge,
        solution: project.solution,
        result: project.result,
        coverImage: project.coverImage?.url
          ? project.coverImage
          : project.thumbnail,
      });

      const firstMissing = Object.values(missingErrors)[0]?.[0];
      if (firstMissing) {
        return {
          success: false,
          error: `Complete required fields before publishing: ${firstMissing}`,
          message: `Complete required fields before publishing: ${firstMissing}`,
          fieldErrors: missingErrors,
        };
      }

      project.status = 'published';
      project.isPublished = true;
    } else {
      project.status = 'draft';
      project.isPublished = false;
    }

    await project.save();
    revalidateProjectCache(project.slug);

    return {
      success: true,
      message:
        project.status === 'published'
          ? `"${project.title}" is now published.`
          : `"${project.title}" moved to draft.`,
      id: String(project._id),
    };
  } catch (error) {
    console.error(
      '[togglePublish]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      error: 'Unable to update publish status right now.',
      message: 'Unable to update publish status right now.',
    };
  }
}

export async function toggleFeatured(id: string): Promise<ProjectActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      error: 'Invalid project identifier.',
      message: 'Invalid project identifier.',
    };
  }

  try {
    await connectDB();
    const project = await Project.findById(validId.data);

    if (!project) {
      return {
        success: false,
        error: 'Project not found.',
        message: 'Project not found.',
      };
    }

    const nextFeatured = !(project.featured ?? project.isFeatured);
    project.featured = nextFeatured;
    project.isFeatured = nextFeatured;
    await project.save();

    revalidateProjectCache(project.slug);

    return {
      success: true,
      message: nextFeatured
        ? `"${project.title}" marked as featured.`
        : `"${project.title}" removed from featured.`,
      id: String(project._id),
    };
  } catch (error) {
    console.error(
      '[toggleFeatured]: Failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      error: 'Unable to toggle featured state right now.',
      message: 'Unable to toggle featured state right now.',
    };
  }
}
