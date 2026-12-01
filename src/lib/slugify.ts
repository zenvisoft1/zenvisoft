import type { Model, Types } from 'mongoose';

/**
 * Converts arbitrary text into a URL-safe lowercase hyphenated slug.
 */
export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Generates a guaranteed-unique slug for a given Mongoose model by appending
 * numeric suffixes (-2, -3, ...) if a collision exists.
 */
export async function generateUniqueSlug<T>(
  model: Model<T>,
  sourceText: string,
  options?: {
    excludeId?: string | Types.ObjectId;
    slugField?: string;
  }
): Promise<string> {
  const slugField = options?.slugField ?? 'slug';
  const baseSlug = slugify(sourceText) || 'item';

  let candidate = baseSlug;
  let counter = 2;

  while (true) {
    const filter: Record<string, unknown> = { [slugField]: candidate };
    if (options?.excludeId) {
      filter._id = { $ne: options.excludeId };
    }

    const exists = await model.exists(filter);
    if (!exists) {
      return candidate;
    }

    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
}

