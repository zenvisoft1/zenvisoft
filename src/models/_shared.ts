import { Schema, Types } from 'mongoose';
import type { ImageAsset, SeoMeta } from '@/types';

export const ImageAssetSchema = new Schema<ImageAsset>(
  {
    url: { type: String, default: '', trim: true },
    publicId: { type: String, default: '', trim: true },
  },
  { _id: false }
);

export const SeoSchema = new Schema<SeoMeta>(
  {
    title: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
  },
  { _id: false }
);

function normalizeValue(val: unknown): unknown {
  if (val instanceof Types.ObjectId) {
    return val.toString();
  }
  if (val instanceof Date) {
    return val.toISOString();
  }
  if (Array.isArray(val)) {
    return val.map(normalizeValue);
  }
  return val;
}

export function applyCleanSerialization<T>(
  schema: Schema<T>,
  omitFields: string[] = []
): void {
  const transform = (_doc: unknown, ret: Record<string, unknown>) => {
    if (ret._id !== undefined) {
      ret.id = String(ret._id);
      delete ret._id;
    }
    delete ret.__v;

    for (const field of omitFields) {
      delete ret[field];
    }

    for (const key of Object.keys(ret)) {
      ret[key] = normalizeValue(ret[key]);
    }

    return ret;
  };

  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform,
  });

  schema.set('toObject', {
    virtuals: true,
    versionKey: false,
    transform,
  });
}

