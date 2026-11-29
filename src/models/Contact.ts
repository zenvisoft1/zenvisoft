import mongoose, { Schema, type Document, type Model } from 'mongoose';

export interface IContact extends Document {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  service: string;
  budget?: string;
  timeline?: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

const ContactSchema = new Schema<IContact>({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
  company: { type: String, trim: true, maxlength: 140 },
  phone: { type: String, trim: true, maxlength: 50 },
  service: { type: String, required: true, trim: true, maxlength: 120 },
  budget: { type: String, trim: true, maxlength: 80 },
  timeline: { type: String, trim: true, maxlength: 80 },
  message: { type: String, required: true, trim: true, maxlength: 5000 },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export const Contact: Model<IContact> =
  mongoose.models.Contact || mongoose.model<IContact>('Contact', ContactSchema);

export default Contact;
