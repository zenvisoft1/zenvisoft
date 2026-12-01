import type { ImageAsset } from '@/types';

export const ALLOWED_UPLOAD_FOLDERS = [
  'services',
  'projects',
  'team',
  'reviews',
  'tools',
  'site',
] as const;

export type UploadFolder = (typeof ALLOWED_UPLOAD_FOLDERS)[number];

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_UPLOAD_SIZE_LABEL = '5 MB';

export type UploadedImageValue = ImageAsset;

export function isAllowedUploadFolder(value: unknown): value is UploadFolder {
  return (
    typeof value === 'string' &&
    (ALLOWED_UPLOAD_FOLDERS as readonly string[]).includes(value)
  );
}

export function isAllowedImageMimeType(
  value: unknown
): value is AllowedImageMimeType {
  return (
    typeof value === 'string' &&
    (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(value)
  );
}

/**
 * Validates a user-pasted direct image URL on the client or server.
 * Only accepts valid https:// URLs and disallows .svg paths.
 */
export function validateHttpsImageUrl(
  rawUrl: string
): { valid: true; url: string } | { valid: false; error: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter an image URL.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Please enter a valid URL starting with https://.',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'Only secure https:// image URLs are allowed.',
    };
  }

  if (parsed.pathname.toLowerCase().endsWith('.svg')) {
    return {
      valid: false,
      error: 'SVG URLs are not allowed. Use JPEG, PNG, WebP, or AVIF.',
    };
  }

  return { valid: true, url: parsed.toString() };
}

/**
 * Parses the JSON value emitted by ImageUploader's hidden input.
 */
export function parseSerializedImage(
  raw: FormDataEntryValue | null
): ImageAsset | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'null') return null;

  try {
    const parsed = JSON.parse(trimmed) as Partial<ImageAsset> | null;
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.url === 'string' &&
      parsed.url.trim()
    ) {
      return {
        url: parsed.url.trim(),
        publicId: typeof parsed.publicId === 'string' ? parsed.publicId.trim() : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Parses the JSON array emitted by ImageListUploader's hidden input.
 */
export function parseSerializedImageList(
  raw: FormDataEntryValue | null
): ImageAsset[] {
  if (typeof raw !== 'string') return [];
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'null') return [];

  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (!Array.isArray(parsed)) return [];
    const items: ImageAsset[] = [];
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry === 'object' &&
        'url' in entry &&
        typeof (entry as { url: unknown }).url === 'string' &&
        (entry as { url: string }).url.trim()
      ) {
        const typed = entry as { url: string; publicId?: unknown };
        items.push({
          url: typed.url.trim(),
          publicId:
            typeof typed.publicId === 'string' ? typed.publicId.trim() : '',
        });
      }
    }
    return items;
  } catch {
    return [];
  }
}
