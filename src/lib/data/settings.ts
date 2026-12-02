import { cache } from 'react';
import { connectDB } from '@/lib/db';
import { SiteSettings, type ISiteSettings } from '@/models/SiteSettings';
import type { ImageAsset } from '@/types';

export interface AdminSiteSettingsDTO {
  companyName: string;
  tagline: string;
  shortDescription: string;
  logo: ImageAsset;
  favicon: ImageAsset;
  email: string;
  whatsappNumber: string;
  phoneDisplay: string;
  address: string;
  city: string;
  country: string;
  businessHours: string;
  timezoneNote: string;
  socials: {
    linkedin: string;
    github: string;
    facebook: string;
    instagram: string;
    x: string;
    youtube: string;
    upwork: string;
    fiverr: string;
  };
  stats: {
    clientsSatisfied: number | null;
    projectsDelivered: number | null;
    yearsOfExperience: number | null;
    countriesServed: number | null;
    showStats: boolean;
  };
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  ogImage: ImageAsset;
  footerText: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink: string;
}

/**
 * Strictly public-safe settings DTO passed to SettingsProvider and public Server Components.
 * Strips Cloudinary publicIds and never exposes CONTACT_TO_EMAIL or any private env value.
 */
export interface PublicSiteSettingsDTO {
  companyName: string;
  tagline: string;
  shortDescription: string;
  logoUrl: string;
  faviconUrl: string;
  ogImageUrl: string;
  email: string;
  whatsappNumber: string;
  phoneDisplay: string;
  address: string;
  city: string;
  country: string;
  businessHours: string;
  timezoneNote: string;
  socials: {
    linkedin: string;
    github: string;
    facebook: string;
    instagram: string;
    x: string;
    youtube: string;
    upwork: string;
    fiverr: string;
  };
  stats: {
    clientsSatisfied: number | null;
    projectsDelivered: number | null;
    yearsOfExperience: number | null;
    countriesServed: number | null;
    showStats: boolean;
  };
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  footerText: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink: string;
}

export interface EnvironmentStatusDTO {
  resendConfigured: boolean;
  cloudinaryConfigured: boolean;
  databaseConnected: boolean;
  authSecretOk: boolean;
}

function normalizeAsset(asset?: Partial<ImageAsset> | null): ImageAsset {
  return {
    url: typeof asset?.url === 'string' ? asset.url.trim() : '',
    publicId: typeof asset?.publicId === 'string' ? asset.publicId.trim() : '',
  };
}

function normalizeNonNegativeInt(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = typeof val === 'number' ? val : Number(String(val).replace(/\D/g, ''));
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.floor(num);
}

function getEnvWhatsAppDigits(): string {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ?? '';
  if (!raw || raw === '8801XXXXXXXXX') return '';
  const digits = raw.replace(/\D/g, '');
  return /^\d{8,15}$/.test(digits) ? digits : '';
}

function getAdminFallbackEmail(): string {
  const raw = process.env.CONTACT_TO_EMAIL?.trim() ?? '';
  if (!raw || raw === 'inbox@yourdomain.com') return '';
  return raw;
}

const loadRawSiteSettingsDoc = cache(
  async (): Promise<Partial<ISiteSettings> | null> => {
    try {
      await connectDB();
      const doc = await SiteSettings.findOne({
        singletonKey: 'default',
      }).lean();
      return doc ?? null;
    } catch {
      return null;
    }
  }
);

/**
 * Loads the singleton SiteSettings merged with safe admin defaults.
 * Pre-populates `email` from CONTACT_TO_EMAIL ONLY for the dashboard form when unset in DB.
 */
export const getSiteSettings = cache(
  async (): Promise<AdminSiteSettingsDTO> => {
    const doc = await loadRawSiteSettingsDoc();
    const storedWhatsApp = doc?.whatsappNumber?.replace(/\D/g, '') ?? '';

    return {
      companyName: doc?.companyName?.trim() || 'Zenvisoft',
      tagline: doc?.tagline?.trim() || 'Software Company',
      shortDescription: doc?.shortDescription?.trim() || '',
      logo: normalizeAsset(doc?.logo),
      favicon: normalizeAsset(doc?.favicon),
      email: doc?.email?.trim() || getAdminFallbackEmail(),
      whatsappNumber: storedWhatsApp || getEnvWhatsAppDigits(),
      phoneDisplay: doc?.phoneDisplay?.trim() || '',
      address: doc?.address?.trim() || '',
      city: doc?.city?.trim() || '',
      country: doc?.country?.trim() || '',
      businessHours: doc?.businessHours?.trim() || '',
      timezoneNote:
        doc?.timezoneNote?.trim() ??
        'We work across US, UK, EU & Middle East time zones.',
      socials: {
        linkedin: doc?.socials?.linkedin?.trim() || '',
        github: doc?.socials?.github?.trim() || '',
        facebook: doc?.socials?.facebook?.trim() || '',
        instagram: doc?.socials?.instagram?.trim() || '',
        x: doc?.socials?.x?.trim() || '',
        youtube: doc?.socials?.youtube?.trim() || '',
        upwork: doc?.socials?.upwork?.trim() || '',
        fiverr: doc?.socials?.fiverr?.trim() || '',
      },
      stats: {
        clientsSatisfied: normalizeNonNegativeInt(doc?.stats?.clientsSatisfied),
        projectsDelivered: normalizeNonNegativeInt(
          doc?.stats?.projectsDelivered
        ),
        yearsOfExperience: normalizeNonNegativeInt(
          doc?.stats?.yearsOfExperience
        ),
        countriesServed: normalizeNonNegativeInt(doc?.stats?.countriesServed),
        showStats: Boolean(doc?.stats?.showStats),
      },
      defaultMetaTitle: doc?.defaultMetaTitle?.trim() || '',
      defaultMetaDescription: doc?.defaultMetaDescription?.trim() || '',
      ogImage: normalizeAsset(doc?.ogImage),
      footerText: doc?.footerText?.trim() || '',
      announcementEnabled: Boolean(doc?.announcementEnabled),
      announcementText: doc?.announcementText?.trim() || '',
      announcementLink: doc?.announcementLink?.trim() || '',
    };
  }
);

/**
 * Loads ONLY public-safe settings for the public website and SettingsProvider.
 * Never exposes CONTACT_TO_EMAIL or Cloudinary publicIds.
 */
export const getPublicSettings = cache(
  async (): Promise<PublicSiteSettingsDTO> => {
    const doc = await loadRawSiteSettingsDoc();
    const storedWhatsApp = doc?.whatsappNumber?.replace(/\D/g, '') ?? '';

    return {
      companyName: doc?.companyName?.trim() || 'Zenvisoft',
      tagline: doc?.tagline?.trim() || 'Software Company',
      shortDescription:
        doc?.shortDescription?.trim() ||
        'Senior engineering team building SaaS, mobile, and AI products for startups and growing companies. Available worldwide.',
      logoUrl: normalizeAsset(doc?.logo).url,
      faviconUrl: normalizeAsset(doc?.favicon).url,
      ogImageUrl: normalizeAsset(doc?.ogImage).url,
      // Strictly DB-stored public email only — never falls back to CONTACT_TO_EMAIL
      email: doc?.email?.trim() || '',
      whatsappNumber: storedWhatsApp || getEnvWhatsAppDigits(),
      phoneDisplay: doc?.phoneDisplay?.trim() || '',
      address: doc?.address?.trim() || '',
      city: doc?.city?.trim() || '',
      country: doc?.country?.trim() || '',
      businessHours: doc?.businessHours?.trim() || '',
      timezoneNote:
        doc?.timezoneNote !== undefined
          ? doc.timezoneNote.trim()
          : 'We work across US, UK, EU & Middle East time zones.',
      socials: {
        linkedin: doc?.socials?.linkedin?.trim() || '',
        github: doc?.socials?.github?.trim() || '',
        facebook: doc?.socials?.facebook?.trim() || '',
        instagram: doc?.socials?.instagram?.trim() || '',
        x: doc?.socials?.x?.trim() || '',
        youtube: doc?.socials?.youtube?.trim() || '',
        upwork: doc?.socials?.upwork?.trim() || '',
        fiverr: doc?.socials?.fiverr?.trim() || '',
      },
      stats: {
        clientsSatisfied: normalizeNonNegativeInt(doc?.stats?.clientsSatisfied),
        projectsDelivered: normalizeNonNegativeInt(
          doc?.stats?.projectsDelivered
        ),
        yearsOfExperience: normalizeNonNegativeInt(
          doc?.stats?.yearsOfExperience
        ),
        countriesServed: normalizeNonNegativeInt(doc?.stats?.countriesServed),
        showStats: Boolean(doc?.stats?.showStats),
      },
      defaultMetaTitle: doc?.defaultMetaTitle?.trim() || '',
      defaultMetaDescription: doc?.defaultMetaDescription?.trim() || '',
      footerText: doc?.footerText?.trim() || '',
      announcementEnabled: Boolean(doc?.announcementEnabled),
      announcementText: doc?.announcementText?.trim() || '',
      announcementLink: doc?.announcementLink?.trim() || '',
    };
  }
);

/**
 * Returns boolean-only environment health indicators for the admin Settings page.
 * Never returns any secret or env string value.
 */
export async function getEnvironmentStatus(): Promise<EnvironmentStatusDTO> {
  let databaseConnected = false;
  try {
    await connectDB();
    databaseConnected = true;
  } catch {
    databaseConnected = false;
  }

  const resendKey = process.env.RESEND_API_KEY?.trim() ?? '';
  const resendConfigured = Boolean(
    resendKey &&
      resendKey !== 'your_resend_api_key' &&
      resendKey !== 're_your_resend_api_key' &&
      process.env.CONTACT_TO_EMAIL?.trim()
  );

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() ?? '';
  const cloudKey = process.env.CLOUDINARY_API_KEY?.trim() ?? '';
  const cloudSecret = process.env.CLOUDINARY_API_SECRET?.trim() ?? '';
  const cloudinaryConfigured = Boolean(
    cloudName &&
      cloudName !== 'your_cloud_name' &&
      cloudKey &&
      cloudKey !== 'your_cloudinary_api_key' &&
      cloudSecret &&
      cloudSecret !== 'your_cloudinary_api_secret'
  );

  const authSecret = process.env.AUTH_SECRET?.trim() ?? '';
  const authSecretOk = Boolean(
    authSecret.length >= 32 &&
      authSecret !== 'replace_with_a_long_random_32_plus_char_secret'
  );

  return {
    resendConfigured,
    cloudinaryConfigured,
    databaseConnected,
    authSecretOk,
  };
}

