import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IService extends Document {
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
  techs: string[];
  order: number;
  isActive: boolean;
  createdAt: Date;
}

const ServiceSchema = new Schema<IService>({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  description: { type: String, required: true, trim: true },
  imageUrl: { type: String, required: true, trim: true },
  techs: { type: [String], default: [] },
  order: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

export const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>('Service', ServiceSchema);

export default Service;

