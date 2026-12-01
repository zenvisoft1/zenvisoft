import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { ImageAsset, SeoMeta } from '@/types';
import {
  applyCleanSerialization,
  ImageAssetSchema,
  SeoSchema,
} from './_shared';

export interface IServiceHero {
  title: string;
  subtitle: string;
  image: ImageAsset;
  ctaLabel: string;
  clientsSatisfiedText: string;
}

export interface IServiceOffering {
  title: string;
  description: string;
  image: ImageAsset;
}

export interface IServiceProcessStep {
  title: string;
  description: string;
}

export interface IServiceProcess {
  heading: string;
  description: string;
  steps: IServiceProcessStep[];
}

export interface IServiceWhyChooseItem {
  title: string;
  description: string;
}

export interface IServiceWhyChoose {
  heading: string;
  items: IServiceWhyChooseItem[];
}

export interface IServiceToolItem {
  name: string;
  logo: ImageAsset;
}

export interface IServiceTools {
  heading: string;
  items: IServiceToolItem[];
}

export interface IServiceCta {
  title: string;
  subtitle: string;
  buttonLabel: string;
}

export interface IService {
  title: string;
  slug: string;
  shortDescription: string;
  icon: string;
  cardImage: ImageAsset;
  hero: IServiceHero;
  offerings: IServiceOffering[];
  process: IServiceProcess;
  whyChoose: IServiceWhyChoose;
  tools: IServiceTools;
  cta: IServiceCta;
  seo: SeoMeta;
  order: number;
  isPublished: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IServiceDocument extends IService, Document {
  id: string;
}

const ServiceHeroSchema = new Schema<IServiceHero>(
  {
    title: { type: String, default: '', trim: true },
    subtitle: { type: String, default: '', trim: true },
    image: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    ctaLabel: { type: String, default: 'Book a Free Call', trim: true },
    clientsSatisfiedText: {
      type: String,
      default: 'Trusted by global startups',
      trim: true,
    },
  },
  { _id: false }
);

const ServiceOfferingSchema = new Schema<IServiceOffering>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    image: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
  },
  { _id: false }
);

const ServiceProcessStepSchema = new Schema<IServiceProcessStep>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ServiceProcessSchema = new Schema<IServiceProcess>(
  {
    heading: { type: String, default: 'Our engineering process', trim: true },
    description: { type: String, default: '', trim: true },
    steps: { type: [ServiceProcessStepSchema], default: [] },
  },
  { _id: false }
);

const ServiceWhyChooseItemSchema = new Schema<IServiceWhyChooseItem>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ServiceWhyChooseSchema = new Schema<IServiceWhyChoose>(
  {
    heading: { type: String, default: 'Why partner with Zenvisoft?', trim: true },
    items: { type: [ServiceWhyChooseItemSchema], default: [] },
  },
  { _id: false }
);

const ServiceToolItemSchema = new Schema<IServiceToolItem>(
  {
    name: { type: String, required: true, trim: true },
    logo: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
  },
  { _id: false }
);

const ServiceToolsSchema = new Schema<IServiceTools>(
  {
    heading: { type: String, default: 'Technologies & tools we use', trim: true },
    items: { type: [ServiceToolItemSchema], default: [] },
  },
  { _id: false }
);

const ServiceCtaSchema = new Schema<IServiceCta>(
  {
    title: {
      type: String,
      default: 'Ready to build something remarkable?',
      trim: true,
    },
    subtitle: {
      type: String,
      default: 'Let our senior engineers turn your requirements into reality.',
      trim: true,
    },
    buttonLabel: { type: String, default: 'Book a Free Call', trim: true },
  },
  { _id: false }
);

const ServiceSchema = new Schema<IServiceDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 180,
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    icon: { type: String, default: 'Layers', trim: true },
    cardImage: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    hero: { type: ServiceHeroSchema, default: () => ({}) },
    offerings: { type: [ServiceOfferingSchema], default: [] },
    process: { type: ServiceProcessSchema, default: () => ({}) },
    whyChoose: { type: ServiceWhyChooseSchema, default: () => ({}) },
    tools: { type: ServiceToolsSchema, default: () => ({}) },
    cta: { type: ServiceCtaSchema, default: () => ({}) },
    seo: { type: SeoSchema, default: () => ({}) },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ServiceSchema.index({ isPublished: 1, order: 1 });
ServiceSchema.index({ isFeatured: 1, isPublished: 1 });

applyCleanSerialization(ServiceSchema);

export const Service: Model<IServiceDocument> =
  mongoose.models.Service ||
  mongoose.model<IServiceDocument>('Service', ServiceSchema);

export default Service;
