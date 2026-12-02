'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { objectIdSchema } from '@/lib/validations/common';
import { Message } from '@/models/Message';

export interface MessageAdminActionResult {
  success: boolean;
  message: string;
}

function revalidateMessagePages(): void {
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/dashboard/messages');
}

export async function markMessageRead(
  id: string,
  isRead: unknown
): Promise<MessageAdminActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  const validRead = z.boolean().safeParse(isRead);

  if (!validId.success || !validRead.success) {
    return {
      success: false,
      message: 'Invalid message request.',
    };
  }

  try {
    await connectDB();
    const updated = await Message.findByIdAndUpdate(
      validId.data,
      { $set: { isRead: validRead.data } },
      { new: true }
    );

    if (!updated) {
      return {
        success: false,
        message: 'Message not found.',
      };
    }

    revalidateMessagePages();

    return {
      success: true,
      message: validRead.data
        ? 'Message marked as read.'
        : 'Message marked as unread.',
    };
  } catch {
    return {
      success: false,
      message: 'Unable to update message state.',
    };
  }
}

export async function toggleMessageArchived(
  id: string
): Promise<MessageAdminActionResult & { isArchived?: boolean }> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid message ID.',
    };
  }

  try {
    await connectDB();
    const doc = await Message.findById(validId.data);
    if (!doc) {
      return {
        success: false,
        message: 'Message not found.',
      };
    }

    doc.isArchived = !doc.isArchived;
    await doc.save();

    revalidateMessagePages();

    return {
      success: true,
      isArchived: doc.isArchived,
      message: doc.isArchived
        ? 'Message archived.'
        : 'Message restored to inbox.',
    };
  } catch {
    return {
      success: false,
      message: 'Unable to update archive status.',
    };
  }
}

export async function deleteMessage(
  id: string
): Promise<MessageAdminActionResult> {
  await requireAdmin();

  const validId = objectIdSchema.safeParse(id);
  if (!validId.success) {
    return {
      success: false,
      message: 'Invalid message ID.',
    };
  }

  try {
    await connectDB();
    const deleted = await Message.findByIdAndDelete(validId.data);
    if (!deleted) {
      return {
        success: false,
        message: 'Message not found.',
      };
    }

    revalidateMessagePages();

    return {
      success: true,
      message: 'Message permanently deleted.',
    };
  } catch {
    return {
      success: false,
      message: 'Unable to delete message right now.',
    };
  }
}

