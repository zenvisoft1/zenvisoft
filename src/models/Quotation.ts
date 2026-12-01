import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { QuotationStatus } from '@/types';
import { applyCleanSerialization } from './_shared';

export interface IQuotation {
  fullName: string;
  email: string;
  company?: string;
  phone?: string;
  service: string;
  budget?: string;
  timeline?: string;
  details: string;
  status: QuotationStatus;
  adminNotes: string;
  source: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
  
}

export interface IQuotationDocument extends IQuotation, Document {
  id: string;
}

const QuotationSchema = new Schema<IQuotationDocument>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    company: { type: String, default: '', trim: true, maxlength: 140 },
    phone: { type: String, default: '', trim: true, maxlength: 50 },
    service: { type: String, required: true, trim: true, maxlength: 140 },
    budget: { type: String, default: '', trim: true, maxlength: 80 },
    timeline: { type: String, default: '', trim: true, maxlength: 80 },
    details: { type: String, required: true, trim: true, maxlength: 5000 },
    status: {
      type: String,
      enum: ['new', 'contacted', 'in_discussion', 'won', 'lost'],
      default: 'new',
    },
    adminNotes: { type: String, default: '', trim: true, maxlength: 5000 },
    source: { type: String, default: 'contact-form', trim: true },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

QuotationSchema.index({ status: 1, isArchived: 1, createdAt: -1 });
QuotationSchema.index({ email: 1 });
QuotationSchema.index({ createdAt: -1 });

applyCleanSerialization(QuotationSchema);

export const Quotation: Model<IQuotationDocument> =
  mongoose.models.Quotation ||
  mongoose.model<IQuotationDocument>('Quotation', QuotationSchema);

export default Quotation;

