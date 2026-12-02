import mongoose, { Schema, type Document, type Model } from 'mongoose';
import { applyCleanSerialization } from './_shared';

export interface IMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMessageDocument extends IMessage, Document {
  id: string;
}

const MessageSchema = new Schema<IMessageDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    isRead: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

MessageSchema.index({ isRead: 1, isArchived: 1, createdAt: -1 });
MessageSchema.index({ isArchived: 1, createdAt: -1 });
MessageSchema.index(
  { name: 'text', email: 'text', subject: 'text' },
  { name: 'message_search_text_idx' }
);

applyCleanSerialization(MessageSchema);

export const Message: Model<IMessageDocument> =
  mongoose.models.Message ||
  mongoose.model<IMessageDocument>('Message', MessageSchema);

export default Message;
