'use server';

import crypto from 'node:crypto';
import dns from 'node:dns';
import net from 'node:net';
import { requireAdmin } from '@/lib/admin-auth';

// Prevent Node 22 Happy Eyeballs 250ms timeout on higher-latency networks to AWS us-east-1
dns.setDefaultResultOrder('ipv4first');
net.setDefaultAutoSelectFamilyAttemptTimeout(5000);

export interface UploadImageResult {
  success: boolean;
  url?: string;
  message: string;
}

const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8 MB

export async function uploadImageAction(
  formData: FormData
): Promise<UploadImageResult> {
  try {
    await requireAdmin();

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return {
        success: false,
        message: 'Cloudinary credentials are missing in .env.local.',
      };
    }

    const file = formData.get('file');
    if (!(file instanceof File) || file.size === 0) {
      return {
        success: false,
        message: 'Please select an image file to upload.',
      };
    }

    if (!file.type.startsWith('image/')) {
      return {
        success: false,
        message: 'Only image files (PNG, JPG, WEBP, SVG, AVIF) are allowed.',
      };
    }

    if (file.size > MAX_FILE_SIZE) {
      return {
        success: false,
        message: 'Image must be smaller than 8 MB.',
      };
    }

    const folder = 'zenvisoft';
    const timestamp = Math.round(Date.now() / 1000).toString();
    const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto
      .createHash('sha1')
      .update(signaturePayload)
      .digest('hex');

    const uploadPayload = new FormData();
    uploadPayload.append('file', file);
    uploadPayload.append('api_key', apiKey);
    uploadPayload.append('timestamp', timestamp);
    uploadPayload.append('folder', folder);
    uploadPayload.append('signature', signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        body: uploadPayload,
      }
    );

    const data = (await response.json()) as {
      secure_url?: string;
      error?: { message?: string };
    };

    if (!response.ok || !data.secure_url) {
      return {
        success: false,
        message: data.error?.message || 'Cloudinary upload failed.',
      };
    }

    return {
      success: true,
      url: data.secure_url,
      message: 'Image uploaded to Cloudinary successfully!',
    };
  } catch (error) {
    console.error('[Cloudinary Upload Error]:', error);
    return {
      success: false,
      message:
        error instanceof Error ? error.message : 'Failed to upload image.',
    };
  }
}
