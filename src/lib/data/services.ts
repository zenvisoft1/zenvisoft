import { cache } from 'react';
import { revalidatePath } from 'next/cache';
import { connectDB } from '@/lib/db';
import {
  findFallbackServiceBySlug,
  getFallbackRelatedServices,
} from '@/lib/fallback-services';
import { Service, type IService } from '@/models/Service';
import type { ImageAsset } from '@/types';

export interface PublicServiceDTO {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  icon: string;
  cardImage: ImageAsset;
  hero: {
    title: string;
    subtitle: string;
    image: ImageAsset;
    ctaLabel: string;
    clientsSatisfiedText: string;
  };
  offerings: Array<{
    title: string;
    description: string;
    image: ImageAsset;
  }>;
  process: {
    heading: string;
    description: string;
    steps: Array<{
      title: string;
      description: string;
    }>;
  };
  whyChoose: {
    heading: string;
    items: Array<{
      title: string;
      description: string;
    }>;
  };
  tools: {
    heading: string;
    items: Array<{
      name: string;
      logo: ImageAsset;
    }>;
  };
  cta: {
    title: string;
    subtitle: string;
    buttonLabel: string;
  };
  seo: {
    title: string;
    description: string;
  };
  order: number;
  isPublished: boolean;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

function normalizeImageAsset(asset?: Partial<ImageAsset> | null): ImageAsset {
  return {
    url: typeof asset?.url === 'string' ? asset.url.trim() : '',
    publicId: typeof asset?.publicId === 'string' ? asset.publicId.trim() : '',
  };
}

function serializeServiceDoc(
  doc: Partial<IService> & { _id: unknown }
): PublicServiceDTO {
  return {
    id: String(doc._id),
    title: doc.title ?? '',
    slug: doc.slug ?? '',
    shortDescription: doc.shortDescription ?? '',
    icon: doc.icon?.trim() || 'Layers',
    cardImage: normalizeImageAsset(doc.cardImage),
    hero: {
      title: doc.hero?.title?.trim() || '',
      subtitle: doc.hero?.subtitle?.trim() || '',
      image: normalizeImageAsset(doc.hero?.image),
      ctaLabel: doc.hero?.ctaLabel?.trim() || 'Get a Free Estimate',
      clientsSatisfiedText: doc.hero?.clientsSatisfiedText?.trim() ?? '',
    },
    offerings: (doc.offerings ?? []).map((item) => ({
      title: item.title ?? '',
      description: item.description ?? '',
      image: normalizeImageAsset(item.image),
    })),
    process: {
      heading: doc.process?.heading?.trim() || 'Our engineering process',
      description: doc.process?.description?.trim() || '',
      steps: (doc.process?.steps ?? []).map((step) => ({
        title: step.title ?? '',
        description: step.description ?? '',
      })),
    },
    whyChoose: {
      heading: doc.whyChoose?.heading?.trim() || 'Why partner with Zenvisoft?',
      items: (doc.whyChoose?.items ?? []).map((item) => ({
        title: item.title ?? '',
        description: item.description ?? '',
      })),
    },
    tools: {
      heading: doc.tools?.heading?.trim() || 'Technologies & tools we use',
      items: (doc.tools?.items ?? []).map((tool) => ({
        name: tool.name ?? '',
        logo: normalizeImageAsset(tool.logo),
      })),
    },
    cta: {
      title:
        doc.cta?.title?.trim() || 'Ready to build something remarkable?',
      subtitle:
        doc.cta?.subtitle?.trim() ||
        'Let our senior engineers turn your requirements into reality.',
      buttonLabel: doc.cta?.buttonLabel?.trim() || 'Get a Free Estimate',
    },
    seo: {
      title: doc.seo?.title?.trim() || '',
      description: doc.seo?.description?.trim() || '',
    },
    order: typeof doc.order === 'number' ? doc.order : 0,
    isPublished: Boolean(doc.isPublished),
    isFeatured: Boolean(doc.isFeatured),
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

/**
 * Loads all published services ordered by `order` ascending.
 * Wrapped in React `cache()` to deduplicate across layout, metadata, and page renders.
 */
export const getPublishedServices = cache(
  async (): Promise<PublicServiceDTO[]> => {
    try {
      await connectDB();
      const docs = await Service.find({ isPublished: true })
        .sort({ order: 1, createdAt: 1 })
        .lean();
      return docs.map((d) => serializeServiceDoc(d));
    } catch (error) {
      console.warn(
        '[getPublishedServices]: Falling back to empty list. (Error: )',
        error instanceof Error ? error.message : 'Unknown error'
      );
      return [];
    }
  }
);

/**
 * Loads a single published service by slug, or returns null if missing/unpublished.
 * Wrapped in React `cache()` so `generateMetadata` and `ServiceDetailPage` share one query.
 */
export const getServiceBySlug = cache(
  async (slug: string): Promise<PublicServiceDTO | null> => {
    const normalizedSlug = slug?.trim().toLowerCase();
    if (!normalizedSlug) return null;

    try {
      await connectDB();
      const doc = await Service.findOne({ slug: normalizedSlug }).lean();

      if (doc) {
        // Respect explicit unpublished drafts saved in DB
        return doc.isPublished ? serializeServiceDoc(doc) : null;
      }

      // No DB document exists for this slug — fall back to built-in public service definitions
      return findFallbackServiceBySlug(normalizedSlug);
    } catch (error) {
      console.warn(
        `[getServiceBySlug]: Failed to fetch "${normalizedSlug}".`,
        error instanceof Error ? error.message : 'Unknown error'
      );
      return findFallbackServiceBySlug(normalizedSlug);
    }
  }
);

/**
 * Loads up to `limit` other published services excluding `currentSlug`.
 */
export const getRelatedServices = cache(
  async (currentSlug: string, limit = 3): Promise<PublicServiceDTO[]> => {
    const normalizedSlug = currentSlug?.trim().toLowerCase();
    const safeLimit = Math.max(1, Math.min(limit, 12));

    try {
      await connectDB();
      const docs = await Service.find({
        isPublished: true,
        slug: { $ne: normalizedSlug },
      })
        .sort({ isFeatured: -1, order: 1, createdAt: 1 })
        .limit(safeLimit)
        .lean();

      if (docs.length > 0) {
        return docs.map((d) => serializeServiceDoc(d));
      }

      return getFallbackRelatedServices(normalizedSlug, safeLimit);
    } catch {
      return getFallbackRelatedServices(normalizedSlug, safeLimit);
    }
  }
);

/**
 * Revalidates all public routes impacted by a Service create/update/delete mutation,
 * including the previous slug when a service slug changes.
 */
export function revalidateServicePaths(
  slug?: string,
  previousSlug?: string
): void {
  revalidatePath('/');
  revalidatePath('/services');
  revalidatePath('/contact');
  revalidatePath('/sitemap.xml');

  if (slug?.trim()) {
    revalidatePath(`/services/${slug.trim().toLowerCase()}`);
  }
  if (
    previousSlug?.trim() &&
    previousSlug.trim().toLowerCase() !== slug?.trim().toLowerCase()
  ) {
    revalidatePath(`/services/${previousSlug.trim().toLowerCase()}`);
  }
}

