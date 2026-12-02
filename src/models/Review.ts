import mongoose, {
  Schema,
  type Document,
  type Model,
  type Types,
} from 'mongoose';
import type { ImageAsset, ReviewSource } from '@/types';
import { applyCleanSerialization, ImageAssetSchema } from './_shared';

export interface IReview {
  clientName: string;
  clientRole: string;
  company: string;
  country: string;
  avatar: ImageAsset;
  rating: number;
  message: string;
  project?: Types.ObjectId | null;
  source: ReviewSource;
  sourceUrl: string;
  hasClientPermission: boolean;
  isFeatured: boolean;
  order: number;
  isVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReviewDocument extends IReview, Document {
  id: string;
}

const ReviewSchema = new Schema<IReviewDocument>(
  {
    clientName: { type: String, required: true, trim: true, maxlength: 120 },
    clientRole: { type: String, required: true, trim: true, maxlength: 140 },
    company: { type: String, default: '', trim: true, maxlength: 140 },
    country: { type: String, default: '', trim: true, maxlength: 100 },
    avatar: {
      type: ImageAssetSchema,
      default: () => ({ url: '', publicId: '' }),
    },
    rating: { type: Number, required: true, min: 1, max: 5, default: 5 },
    message: { type: String, required: true, trim: true, maxlength: 600 },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    source: {
      type: String,
      enum: ['direct', 'upwork', 'fiverr', 'clutch', 'linkedin', 'other'],
      default: 'direct',
    },
    sourceUrl: {
      type: String,
      default: '',
      trim: true,
    },
    hasClientPermission: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ReviewSchema.index({
  isVisible: 1,
  hasClientPermission: 1,
  isFeatured: -1,
  order: 1,
});
ReviewSchema.index({ rating: -1 });
ReviewSchema.index({ project: 1 });

applyCleanSerialization(ReviewSchema);

export const Review: Model<IReviewDocument> =
  mongoose.models.Review ||
  mongoose.model<IReviewDocument>('Review', ReviewSchema);

export default Review;
