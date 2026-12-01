import { NextResponse } from 'next/server';
import { getAdminOrNull } from '@/lib/auth';
import { uploadImageBuffer } from '@/lib/cloudinary';
import {
  type AllowedImageMimeType,
  isAllowedImageMimeType,
  isAllowedUploadFolder,
  MAX_UPLOAD_SIZE_BYTES,
} from '@/lib/media-constants';

export const runtime = 'nodejs';

const MAX_UPLOADS_PER_WINDOW = 20;
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

/**
 * In-memory upload rate limiter (20 uploads per admin per 10 minutes).
 * For multi-instance deployments, back this with Redis.
 */
const uploadRateStore = new Map<string, { count: number; resetAt: number }>();

function checkAndConsumeUploadQuota(adminId: string): boolean {
  const now = Date.now();
  const existing = uploadRateStore.get(adminId);

  if (!existing || existing.resetAt <= now) {
    uploadRateStore.set(adminId, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }

  if (existing.count >= MAX_UPLOADS_PER_WINDOW) {
    return false;
  }

  existing.count += 1;
  return true;
}

/**
 * Verifies that the leading binary magic bytes match the declared MIME type.
 * Explicitly supports only JPEG, PNG, WebP, and AVIF (never SVG/XML/HTML).
 */
function matchesImageMagicBytes(
  buffer: Buffer,
  mimeType: AllowedImageMimeType
): boolean {
  switch (mimeType) {
    case 'image/jpeg': {
      // JPEG SOI + marker: FF D8 FF
      return (
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
      );
    }

    case 'image/png': {
      // PNG 8-byte signature: 89 50 4E 47 0D 0A 1A 0A
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    }

    case 'image/webp': {
      // RIFF....WEBP
      return (
        buffer.length >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP'
      );
    }

    case 'image/avif': {
      // ISOBMFF ftyp box containing major or compatible brand 'avif' or 'avis'
      if (buffer.length < 16) return false;
      if (buffer.toString('ascii', 4, 8) !== 'ftyp') return false;

      const majorBrand = buffer.toString('ascii', 8, 12);
      if (majorBrand === 'avif' || majorBrand === 'avis') {
        return true;
      }

      const declaredBoxSize = buffer.readUInt32BE(0);
      const scanEnd = Math.min(
        declaredBoxSize >= 16 ? declaredBoxSize : 64,
        buffer.length,
        128
      );

      for (let offset = 16; offset + 4 <= scanEnd; offset += 4) {
        const brand = buffer.toString('ascii', offset, offset + 4);
        if (brand === 'avif' || brand === 'avis') {
          return true;
        }
      }
      return false;
    }

    default:
      return false;
  }
}

export async function POST(request: Request) {
  const admin = await getAdminOrNull();
  if (!admin) {
    return NextResponse.json(
      { error: 'Unauthorized. Please sign in to upload media.' },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body. Expected multipart/form-data.' },
      { status: 400 }
    );
  }

  const rawFolder = formData.get('folder');
  if (!isAllowedUploadFolder(rawFolder)) {
    return NextResponse.json(
      {
        error:
          'Invalid upload folder. Allowed folders: services, projects, team, reviews, tools, site.',
      },
      { status: 400 }
    );
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: 'Please provide an image file under the "file" field.' },
      { status: 400 }
    );
  }

  if (file.size <= 0) {
    return NextResponse.json(
      { error: 'The selected image file is empty.' },
      { status: 400 }
    );
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return NextResponse.json(
      { error: 'Image exceeds the maximum allowed size of 5 MB.' },
      { status: 400 }
    );
  }

  if (!isAllowedImageMimeType(file.type)) {
    return NextResponse.json(
      {
        error:
          'Unsupported image format. Allowed types: JPEG, PNG, WebP, and AVIF (SVG is not allowed).',
      },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.byteLength <= 0 || buffer.byteLength > MAX_UPLOAD_SIZE_BYTES) {
    return NextResponse.json(
      { error: 'Image exceeds the maximum allowed size of 5 MB.' },
      { status: 400 }
    );
  }

  if (!matchesImageMagicBytes(buffer, file.type)) {
    return NextResponse.json(
      {
        error:
          'File content signature does not match the declared image format.',
      },
      { status: 400 }
    );
  }

  if (!checkAndConsumeUploadQuota(admin.id)) {
    return NextResponse.json(
      {
        error:
          'Upload limit reached (maximum 20 uploads per 10 minutes). Please wait before uploading more images.',
      },
      { status: 429 }
    );
  }

  try {
    const uploaded = await uploadImageBuffer(
      buffer,
      `zenvisoft/${rawFolder}`
    );

    return NextResponse.json(
      {
        url: uploaded.url,
        publicId: uploaded.publicId,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      '[Upload Route Error]: Image upload failed.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return NextResponse.json(
      {
        error: 'Unable to upload image right now. Please try again shortly.',
      },
      { status: 500 }
    );
  }
}

