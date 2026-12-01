import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { applyCleanSerialization } from './_shared';

export interface ISiteSocials {
  linkedin?: string;
  github?: string;
  facebook?: string;
  instagram?: string;
  x?: string;
}

export interface ISiteStats {
  clientsSatisfied: string;
  projectsDelivered: string;
  yearsOfExperience: string;
  countriesServed: string;
}

export interface ISiteSettings {
  singletonKey: string;
  companyName: string;
  tagline: string;
  email: string;
  whatsappNumber: string;
  address: string;
  socials: ISiteSocials;
  stats: ISiteStats;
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
  },
  { _id: false }
);

const SiteStatsSchema = new Schema<ISiteStats>(
  {
    clientsSatisfied: { type: String, default: '30+', trim: true },
    projectsDelivered: { type: String, default: '40+', trim: true },
    yearsOfExperience: { type: String, default: '5+', trim: true },
    countriesServed: { type: String, default: '10+', trim: true },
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
    companyName: { type: String, default: 'Zenvisoft', trim: true },
    tagline: {
      type: String,
      default: 'Ship production-grade SaaS and AI products in weeks, not quarters.',
      trim: true,
    },
    email: { type: String, default: 'hello@zenvisoft.com', trim: true },
    whatsappNumber: { type: String, default: '8801571320243', trim: true },
    address: { type: String, default: '', trim: true },
    socials: { type: SiteSocialsSchema, default: () => ({}) },
    stats: { type: SiteStatsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

applyCleanSerialization(SiteSettingsSchema);

export const SiteSettings: Model<ISiteSettingsDocument> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettingsDocument>('SiteSettings', SiteSettingsSchema);

export default SiteSettings;

