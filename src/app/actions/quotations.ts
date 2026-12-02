'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { objectIdSchema } from '@/lib/validations/common';
import {
  quotationStatusSchema,
  sanitizeMultiLine,
} from '@/lib/validations/quotation';
import { Quotation } from '@/models/Quotation';

export interface QuotationAdminActionResult {
  success: boolean;
  message: string;
}

const adminNotesSchema = z.preprocess(
  sanitizeMultiLine,
  z.string().max(5000, 'Notes cannot exceed 5,000 characters.')
);

function revalidateQuotationPages(id?: string): void {
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard/quotations');
  if (id) {
    revalidatePath(`/dashboard/quotations/${id}`);
  }
}

export async function updateQuotationStatus(
  id: string,
  status: unknown
): Promise<QuotationAdminActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  const validStatus = quotationStatusSchema.safeParse(status);

  if (!validId.success || !validStatus.success) {
    return {
      success: false,
      message: 'Invalid quotation ID or status value.',
    };
  }

  try {
    await connectDB();
    const updated = await Quotation.findByIdAndUpdate(
      validId.data,
      {
        $set: {
          status: validStatus.data,
          statusUpdatedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!updated) {
      return {
        success: false,
        message: 'Quotation not found.',
      };
    }

    revalidateQuotationPages(validId.data);

    return {
      success: true,
      message: 'Quotation status updated.',
    };
  } catch {
    return {
      success: false,
      message: 'Unable to update status right now.',
    };
  }
}

export async function saveQuotationNotes(
  id: string,
  notes: unknown
): Promise<QuotationAdminActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  const validNotes = adminNotesSchema.safeParse(notes ?? '');

  if (!validId.success || !validNotes.success) {
    return {
      success: false,
      message:
        validNotes.error?.issues[0]?.message || 'Invalid quotation notes.',
    };
  }

  try {
    await connectDB();
    const updated = await Quotation.findByIdAndUpdate(
      validId.data,
      {
        $set: {
          adminNotes: validNotes.data,
        },
      },
      { new: true }
    );

    if (!updated) {
      return {
        success: false,
        message: 'Quotation not found.',
      };
    }

    revalidateQuotationPages(validId.data);

    return {
      success: true,
      message: 'Internal notes saved.',
    };
  } catch {
    return {
      success: false,
      message: 'Unable to save internal notes right now.',
    };
  }
}

export async function toggleQuotationArchived(
  id: string
): Promise<QuotationAdminActionResult & { isArchived?: boolean }> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid quotation ID.',
    };
  }

  try {
    await connectDB();
    const doc = await Quotation.findById(validId.data);
    if (!doc) {
      return {
        success: false,
        message: 'Quotation not found.',
      };
    }

    doc.isArchived = !doc.isArchived;
    await doc.save();

    revalidateQuotationPages(validId.data);

    return {
      success: true,
      isArchived: doc.isArchived,
      message: doc.isArchived
        ? 'Quotation archived.'
        : 'Quotation restored to active inbox.',
    };
  } catch {
    return {
      success: false,
      message: 'Unable to update archive state right now.',
    };
  }
}

export async function deleteQuotation(
  id: string
): Promise<QuotationAdminActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid quotation ID.',
    };
  }

  try {
    await connectDB();
    const deleted = await Quotation.findByIdAndDelete(validId.data);
    if (!deleted) {
      return {
        success: false,
        message: 'Quotation not found.',
      };
    }

    revalidateQuotationPages();

    return {
      success: true,
      message: 'Quotation permanently deleted.',
    };
  } catch {
    return {
      success: false,
      message: 'Unable to delete quotation right now.',
    };
  }
}

export async function markQuotationRead(
  id: string,
  isRead: unknown = true
): Promise<QuotationAdminActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  const validBool = z.boolean().safeParse(isRead);

  if (!validId.success || !validBool.success) {
    return {
      success: false,
      message: 'Invalid request.',
    };
  }

  try {
    await connectDB();
    await Quotation.findByIdAndUpdate(validId.data, {
      $set: { isRead: validBool.data },
    });

    revalidateQuotationPages(validId.data);

    return {
      success: true,
      message: validBool.data
        ? 'Marked as read.'
        : 'Marked as unread.',
    };
  } catch {
    return {
      success: false,
      message: 'Unable to update read status.',
    };
  }
}

