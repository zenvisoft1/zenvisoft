import dns from 'node:dns';
import net from 'node:net';
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';

// Prevent Node 22 Happy Eyeballs 250ms timeout on higher-latency links to AWS us-east-1
dns.setDefaultResultOrder('ipv4first');
net.setDefaultAutoSelectFamilyAttemptTimeout(5000);

let isConfigured = false;

function ensureCloudinaryConfigured(): void {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      'Missing Cloudinary server configuration. Ensure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are set on the server.'
    );
  }

  if (!isConfigured) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    isConfigured = true;
  }
}

export interface UploadedCloudinaryImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

/**
 * Uploads an image Buffer to Cloudinary via upload_stream.
 * Delivers with automatic format and quality (f_auto,q_auto).
 */
export async function uploadImageBuffer(
  buffer: Buffer,
  folder: string
): Promise<UploadedCloudinaryImage> {
  ensureCloudinaryConfigured();

  const cleanFolder = folder.trim().replace(/^\/+|\/+$/g, '');
  const targetFolder = cleanFolder.startsWith('zenvisoft/')
    ? cleanFolder
    : `zenvisoft/${cleanFolder}`;

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: targetFolder,
        resource_type: 'image',
        unique_filename: true,
        overwrite: false,
      },
      (error, uploadResult) => {
        if (error || !uploadResult) {
          reject(
            error ?? new Error('Cloudinary upload stream returned no result.')
          );
          return;
        }
        resolve(uploadResult);
      }
    );

    uploadStream.end(buffer);
  });

  const deliveryUrl = result.secure_url.includes('/image/upload/')
    ? result.secure_url.replace(
        '/image/upload/',
        '/image/upload/f_auto,q_auto/'
      )
    : result.secure_url;

  return {
    url: deliveryUrl,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
  };
}

/**
 * Deletes an image from Cloudinary by publicId. Safely ignores empty IDs.
 */
export async function deleteImage(publicId: string): Promise<void> {
  const trimmed = typeof publicId === 'string' ? publicId.trim() : '';
  if (!trimmed) {
    return;
  }

  ensureCloudinaryConfigured();

  await cloudinary.uploader.destroy(trimmed, {
    resource_type: 'image',
    invalidate: true,
  });
}

