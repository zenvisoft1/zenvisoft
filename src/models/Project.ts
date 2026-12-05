import mongoose, {
  Schema,
  type Document,
  type Model,
  type Types,
} from 'mongoose';
import type { ImageAsset, SeoMeta } from '@/types';
import {
  applyCleanSerialization,
  ImageAssetSchema,
  SeoSchema,
} from './_shared';

export interface IProjectMetric {
  label: string;
  value: string;
}

export type IProjectResult = IProjectMetric;

export interface IProjectTestimonial {
  quote: string;
  authorName: string;
  authorRole: string;
}

export type ProjectStatus = 'draft' | 'published';

export interface IProject {
  title: string;
  slug: string;
  shortDescription: string;
  problem: string;
  solution: string;
  result: string;
  metrics: IProjectMetric[];
  category: string;
  industry: string;
  clientName: string;
  clientCountry: string;
  duration: string;
  year: number;
  myRole: string;
  techStack: string[];
  tags: string[];
  coverImage: ImageAsset;
  gallery: ImageAsset[];
  liveUrl?: string;
  testimonial: IProjectTestimonial;
  featured: boolean;
  status: ProjectStatus;
  order: number;
  seo: SeoMeta;
  // Legacy compatibility fields kept synced for overview/existing queries
  services: Types.ObjectId[];
  summary: string;
  challenge: string;
  results: IProjectMetric[];
  thumbnail: ImageAsset;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProjectDocument extends IProject, Document {
  id: string;
}

const ProjectMetricSchema = new Schema<IProjectMetric>(
  {
    label: { type: String, required: true, trim: true, maxlength: 100 },
    value: { type: String, required: true, trim: true, maxlength: 80 },
  },
  { _id: false }
);

const ProjectTestimonialSchema = new Schema<IProjectTestimonial>(
  {
    quote: { type: String, default: '', trim: true, maxlength: 800 },
    authorName: { type: String, default: '', trim: true, maxlength: 120 },
    authorRole: { type: String, default: '', trim: true, maxlength: 140 },
  },
  { _id: false }
);

const ProjectSchema = new Schema<IProjectDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 200,
    },
    shortDescription: { type: String, default: '', trim: true, maxlength: 500 },
    problem: { type: String, default: '', trim: true, maxlength: 6000 },
    solution: { type: String, default: '', trim: true, maxlength: 6000 },
    result: { type: String, default: '', trim: true, maxlength: 6000 },
    metrics: { type: [ProjectMetricSchema], default: [] },
    category: { type: String, required: true, default: 'SaaS', trim: true, maxlength: 80 },
    industry: { type: String, default: '', trim: true, maxlength: 100 },
    clientName: { type: String, default: '', trim: true, maxlength: 140 },
    clientCountry: { type: String, default: '', trim: true, maxlength: 100 },
    duration: { type: String, default: '', trim: true, maxlength: 80 },
    year: { type: Number, default: () => new Date().getFullYear() },
    myRole: { type: String, default: '', trim: true, maxlength: 140 },
    techStack: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    coverImage: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    gallery: { type: [ImageAssetSchema], default: [] },
    liveUrl: { type: String, default: '', trim: true },
    testimonial: { type: ProjectTestimonialSchema, default: () => ({}) },
    featured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    order: { type: Number, default: 0 },
    seo: { type: SeoSchema, default: () => ({}) },

    // Synced legacy fields for existing Overview aggregations & queries
    services: [{ type: Schema.Types.ObjectId, ref: 'Service' }],
    summary: { type: String, default: '', trim: true, maxlength: 1000 },
    challenge: { type: String, default: '', trim: true },
    results: { type: [ProjectMetricSchema], default: [] },
    thumbnail: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ProjectSchema.index({ status: 1, featured: -1, order: 1, createdAt: -1 });
ProjectSchema.index({ isPublished: 1, order: 1 });
ProjectSchema.index({ isFeatured: 1, isPublished: 1 });
ProjectSchema.index({ category: 1, status: 1 });

applyCleanSerialization(ProjectSchema);

if (mongoose.models.Project) {
  delete mongoose.models.Project;
}

export const Project: Model<IProjectDocument> =
  mongoose.model<IProjectDocument>('Project', ProjectSchema);

export default Project;
