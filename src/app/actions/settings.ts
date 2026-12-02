'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { cleanupReplacedImages } from '@/lib/media';
import { siteSettingsSchema } from '@/lib/validations/settings';
import { SiteSettings } from '@/models/SiteSettings';

export interface SaveSiteSettingsResult {
  success: boolean;
  message: string;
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

export async function saveSiteSettings(
  data: unknown
): Promise<SaveSiteSettingsResult> {
  await requireAdmin();

  const parsed = siteSettingsSchema.safeParse(data);
  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ||
        'Please fix the highlighted fields before saving.',
      fieldErrors: collectFieldErrors(parsed.error.issues),
    };
  }

  try {
    await connectDB();

    const existing = await SiteSettings.findOne({
      singletonKey: 'default',
    }).lean();

    const oldAssets = [existing?.logo, existing?.favicon, existing?.ogImage];
    const newAssets = [
      parsed.data.logo,
      parsed.data.favicon,
      parsed.data.ogImage,
    ];

    await SiteSettings.findOneAndUpdate(
      { singletonKey: 'default' },
      {
        $set: {
          ...parsed.data,
          singletonKey: 'default',
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    // Clean up any replaced or removed Cloudinary images (strictly zenvisoft/*)
    await cleanupReplacedImages(oldAssets, newAssets);

    revalidatePath('/', 'layout');

    return {
      success: true,
      message: 'Site settings saved and published across the website.',
    };
  } catch (error) {
    console.error(
      '[saveSiteSettings Error]: Failed to upsert singleton settings.',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return {
      success: false,
      message: 'Unable to save site settings right now. Please try again.',
    };
  }
}

