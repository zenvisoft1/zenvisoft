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

export interface IProjectResult {
  label: string;
  value: string;
}

export interface IProject {
  title: string;
  slug: string;
  clientName: string;
  clientCountry: string;
  category: string;
  services: Types.ObjectId[];
  summary: string;
  challenge: string;
  solution: string;
  results: IProjectResult[];
  techStack: string[];
  thumbnail: ImageAsset;
  gallery: ImageAsset[];
  liveUrl?: string;
  year: number;
  seo: SeoMeta;
  order: number;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProjectDocument extends IProject, Document {
  id: string;
}

const ProjectResultSchema = new Schema<IProjectResult>(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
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
    clientName: { type: String, default: '', trim: true, maxlength: 140 },
    clientCountry: { type: String, default: '', trim: true, maxlength: 100 },
    category: { type: String, required: true, default: 'SaaS', trim: true },
    services: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Service',
      },
    ],
    summary: { type: String, required: true, trim: true, maxlength: 1000 },
    challenge: { type: String, default: '', trim: true },
    solution: { type: String, default: '', trim: true },
    results: { type: [ProjectResultSchema], default: [] },
    techStack: { type: [String], default: [] },
    thumbnail: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    gallery: { type: [ImageAssetSchema], default: [] },
    liveUrl: { type: String, default: '', trim: true },
    year: { type: Number, default: () => new Date().getFullYear() },
    seo: { type: SeoSchema, default: () => ({}) },
    order: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ProjectSchema.index({ isPublished: 1, order: 1 });
ProjectSchema.index({ isFeatured: 1, isPublished: 1 });
ProjectSchema.index({ category: 1, isPublished: 1 });

applyCleanSerialization(ProjectSchema);

export const Project: Model<IProjectDocument> =
  mongoose.models.Project ||
  mongoose.model<IProjectDocument>('Project', ProjectSchema);

export default Project;
