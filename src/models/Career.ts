import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface ICareer extends Document {
  title: string;
  slug: string;
  department: string;
  location: string;
  type: string;
  description: string;
  tags: string[];
  isActive: boolean;
  createdAt: Date;
}

const CareerSchema = new Schema<ICareer>({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
  department: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  type: { type: String, default: 'Full-time', trim: true },
  description: { type: String, default: '', trim: true },
  tags: { type: [String], default: [] },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

export const Career: Model<ICareer> =
  mongoose.models.Career || mongoose.model<ICareer>('Career', CareerSchema);

export default Career;

