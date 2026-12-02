import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { ImageAsset } from '@/types';
import { applyCleanSerialization, ImageAssetSchema } from './_shared';

export interface ISiteSocials {
  linkedin: string;
  github: string;
  facebook: string;
  instagram: string;
  x: string;
  youtube: string;
  upwork: string;
  fiverr: string;
}

export interface ISiteStats {
  clientsSatisfied: number | null;
  projectsDelivered: number | null;
  yearsOfExperience: number | null;
  countriesServed: number | null;
  showStats: boolean;
}

export interface ISiteSettings {
  singletonKey: string;
  // a) Company
  companyName: string;
  tagline: string;
  shortDescription: string;
  logo: ImageAsset;
  favicon: ImageAsset;
  // b) Contact
  email: string;
  whatsappNumber: string;
  phoneDisplay: string;
  address: string;
  city: string;
  country: string;
  businessHours: string;
  timezoneNote: string;
  // c) Socials
  socials: ISiteSocials;
  // d) Stats
  stats: ISiteStats;
  // e) Defaults for SEO
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  ogImage: ImageAsset;
  // f) Footer
  footerText: string;
  // g) Announcement bar
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISiteSettingsDocument extends ISiteSettings, Document {
  id: string;
}

const SiteSocialsSchema = new Schema<ISiteSocials>(
  {
    linkedin: { type: String, default: '', trim: true },
    github: { type: String, default: '', trim: true },
    facebook: { type: String, default: '', trim: true },
    instagram: { type: String, default: '', trim: true },
    x: { type: String, default: '', trim: true },
    youtube: { type: String, default: '', trim: true },
    upwork: { type: String, default: '', trim: true },
    fiverr: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const SiteStatsSchema = new Schema<ISiteStats>(
  {
    clientsSatisfied: { type: Number, default: null, min: 0 },
    projectsDelivered: { type: Number, default: null, min: 0 },
    yearsOfExperience: { type: Number, default: null, min: 0 },
    countriesServed: { type: Number, default: null, min: 0 },
    showStats: { type: Boolean, default: false },
  },
  { _id: false }
);

const SiteSettingsSchema = new Schema<ISiteSettingsDocument>(
  {
    singletonKey: {
      type: String,
      default: 'default',
      unique: true,
      immutable: true,
    },
    // a) Company
    companyName: {
      type: String,
      default: 'Zenvisoft',
      trim: true,
      maxlength: 120,
    },
    tagline: {
      type: String,
      default: 'Software Company',
      trim: true,
      maxlength: 160,
    },
    shortDescription: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
    logo: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    favicon: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    // b) Contact
    email: { type: String, default: '', trim: true, maxlength: 160 },
    whatsappNumber: { type: String, default: '', trim: true, maxlength: 20 },
    phoneDisplay: { type: String, default: '', trim: true, maxlength: 60 },
    address: { type: String, default: '', trim: true, maxlength: 240 },
    city: { type: String, default: '', trim: true, maxlength: 100 },
    country: { type: String, default: '', trim: true, maxlength: 100 },
    businessHours: { type: String, default: '', trim: true, maxlength: 140 },
    timezoneNote: {
      type: String,
      default: 'We work across US, UK, EU & Middle East time zones.',
      trim: true,
      maxlength: 180,
    },
    // c) Socials
    socials: { type: SiteSocialsSchema, default: () => ({}) },
    // d) Stats
    stats: { type: SiteStatsSchema, default: () => ({}) },
    // e) SEO
    defaultMetaTitle: {
      type: String,
      default: '',
      trim: true,
      maxlength: 60,
    },
    defaultMetaDescription: {
      type: String,
      default: '',
      trim: true,
      maxlength: 160,
    },
    ogImage: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    // f) Footer
    footerText: { type: String, default: '', trim: true, maxlength: 240 },
    // g) Announcement bar
    announcementEnabled: { type: Boolean, default: false },
    announcementText: {
      type: String,
      default: '',
      trim: true,
      maxlength: 140,
    },
    announcementLink: {
      type: String,
      default: '',
      trim: true,
      maxlength: 300,
    },
  },
  { timestamps: true }
);

applyCleanSerialization(SiteSettingsSchema);

// Refresh model in dev hot-reload if schema fields were extended
if (mongoose.models.SiteSettings) {
  delete mongoose.models.SiteSettings;
}

export const SiteSettings: Model<ISiteSettingsDocument> =
  mongoose.model<ISiteSettingsDocument>('SiteSettings', SiteSettingsSchema);

export default SiteSettings;
