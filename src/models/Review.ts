import mongoose, {
  Schema,
  type Document,
  type Model,
  type Types,
} from 'mongoose';
import type { ImageAsset } from '@/types';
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
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
  },
  { timestamps: true }
);

ReviewSchema.index({ isVisible: 1, order: 1 });
ReviewSchema.index({ rating: -1 });
ReviewSchema.index({ project: 1 });

applyCleanSerialization(ReviewSchema);

export const Review: Model<IReviewDocument> =
  mongoose.models.Review ||
  mongoose.model<IReviewDocument>('Review', ReviewSchema);

export default Review;

