'use server';

import { requireAdmin } from '@/lib/auth';
import { deleteImage } from '@/lib/cloudinary';

export interface DeleteMediaResult {
  success: boolean;
  message: string;
}

export async function deleteMedia(
  publicId: string
): Promise<DeleteMediaResult> {
  await requireAdmin();

  const trimmed = typeof publicId === 'string' ? publicId.trim() : '';

  if (
    !trimmed ||
    !trimmed.startsWith('zenvisoft/') ||
    trimmed.includes('..')
  ) {
    return {
      success: false,
      message:
        'Invalid publicId. Only assets under the "zenvisoft/" folder can be deleted.',
    };
  }

  try {
    await deleteImage(trimmed);
    return {
      success: true,
      message: 'Media asset deleted from Cloudinary.',
    };
  } catch (error) {
    console.error(
      '[Delete Media Action Error]: Failed to delete asset.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message: 'Unable to delete media from Cloudinary right now.',
    };
  }
}

