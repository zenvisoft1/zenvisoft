import { deleteImage } from '@/lib/cloudinary';
import type { ImageAsset } from '@/types';

export type ImageCollectionInput =
  | ImageAsset
  | null
  | undefined
  | ReadonlyArray<ImageAsset | null | undefined>;

function extractManagedPublicIds(input: ImageCollectionInput): Set<string> {
  const ids = new Set<string>();
  if (!input) return ids;

  const list = Array.isArray(input) ? input : [input];
  for (const item of list) {
    const publicId = item?.publicId?.trim();
    if (publicId && publicId.startsWith('zenvisoft/') && !publicId.includes('..')) {
      ids.add(publicId);
    }
  }

  return ids;
}

/**
 * Deletes any previously uploaded Cloudinary assets (zenvisoft/*) present in
 * `oldImages` that are no longer referenced in `newImages`.
 * Call this inside form-saving Server Actions AFTER the database write succeeds.
 */
export async function cleanupReplacedImages(
  oldImages: ImageCollectionInput,
  newImages: ImageCollectionInput
): Promise<{ deleted: string[]; failed: string[] }> {
  const oldIds = extractManagedPublicIds(oldImages);
  const newIds = extractManagedPublicIds(newImages);

  const toDelete: string[] = [];
  for (const id of oldIds) {
    if (!newIds.has(id)) {
      toDelete.push(id);
    }
  }

  if (toDelete.length === 0) {
    return { deleted: [], failed: [] };
  }

  const results = await Promise.allSettled(
    toDelete.map(async (id) => {
      await deleteImage(id);
      return id;
    })
  );

  const deleted: string[] = [];
  const failed: string[] = [];

  results.forEach((res, idx) => {
    const id = toDelete[idx]!;
    if (res.status === 'fulfilled') {
      deleted.push(id);
    } else {
      failed.push(id);
    }
  });

  return { deleted, failed };
}

