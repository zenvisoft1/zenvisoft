import mongoose, { Schema, type Document, type Model } from 'mongoose';
import type { PreferredContactMethod } from '@/lib/validations/quotation';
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
  preferredContact?: PreferredContactMethod;
  referenceLink?: string;
  timezone?: string;
  details: string;
  status: QuotationStatus;
  adminNotes: string;
  source: string;
  isArchived: boolean;
  isRead: boolean;
  statusUpdatedAt: Date | null;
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
    service: { type: String, required: true, trim: true, maxlength: 160 },
    budget: { type: String, default: '', trim: true, maxlength: 80 },
    timeline: { type: String, default: '', trim: true, maxlength: 80 },
    preferredContact: {
      type: String,
      enum: ['Email', 'WhatsApp', 'Video call'],
      default: 'Email',
    },
    referenceLink: { type: String, default: '', trim: true, maxlength: 500 },
    timezone: { type: String, default: '', trim: true, maxlength: 64 },
    details: { type: String, required: true, trim: true, maxlength: 3000 },
    status: {
      type: String,
      enum: ['new', 'contacted', 'in_discussion', 'won', 'lost'],
      default: 'new',
    },
    adminNotes: { type: String, default: '', trim: true, maxlength: 5000 },
    source: { type: String, default: 'contact-form', trim: true },
    isArchived: { type: Boolean, default: false },
    isRead: { type: Boolean, default: false },
    statusUpdatedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

QuotationSchema.index({ createdAt: -1 });
QuotationSchema.index({ status: 1, createdAt: -1 });
QuotationSchema.index({ isArchived: 1, createdAt: -1 });
QuotationSchema.index({ isArchived: 1, service: 1, createdAt: -1 });
QuotationSchema.index({ isRead: 1, isArchived: 1 });
QuotationSchema.index({ status: 1, isArchived: 1, createdAt: -1 });
QuotationSchema.index(
  { fullName: 'text', email: 'text', company: 'text' },
  { name: 'quotation_search_text_idx' }
);

applyCleanSerialization(QuotationSchema);

export const Quotation: Model<IQuotationDocument> =
  mongoose.models.Quotation ||
  mongoose.model<IQuotationDocument>('Quotation', QuotationSchema);

export default Quotation;
