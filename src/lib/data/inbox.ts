import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import type { PreferredContactMethod } from '@/lib/validations/quotation';
import { Message, type IMessage } from '@/models/Message';
import { Quotation, type IQuotation } from '@/models/Quotation';
import type { QuotationStatus } from '@/types';

export type QuotationFilterTab =
  | 'all'
  | QuotationStatus
  | 'archived';

export type MessageFilterTab = 'all' | 'unread' | 'archived';

export interface QuotationDTO {
  id: string;
  fullName: string;
  email: string;
  company: string;
  phone: string;
  service: string;
  budget: string;
  timeline: string;
  preferredContact: PreferredContactMethod;
  referenceLink: string;
  timezone: string;
  details: string;
  status: QuotationStatus;
  adminNotes: string;
  source: string;
  isArchived: boolean;
  isRead: boolean;
  statusUpdatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuotationTabCounts {
  all: number;
  new: number;
  contacted: number;
  in_discussion: number;
  won: number;
  lost: number;
  archived: number;
}

export interface PaginatedQuotationsResult {
  items: QuotationDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  counts: QuotationTabCounts;
}

export interface MessageDTO {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MessageTabCounts {
  all: number;
  unread: number;
  archived: number;
}

export interface PaginatedMessagesResult {
  items: MessageDTO[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  counts: MessageTabCounts;
}

const DEFAULT_PAGE_SIZE = 20;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeQuotation(
  doc: Partial<IQuotation> & { _id: unknown }
): QuotationDTO {
  return {
    id: String(doc._id),
    fullName: doc.fullName ?? '',
    email: doc.email ?? '',
    company: doc.company ?? '',
    phone: doc.phone ?? '',
    service: doc.service ?? '',
    budget: doc.budget ?? '',
    timeline: doc.timeline ?? '',
    preferredContact:
      doc.preferredContact === 'WhatsApp' ||
      doc.preferredContact === 'Video call'
        ? doc.preferredContact
        : 'Email',
    referenceLink: doc.referenceLink ?? '',
    timezone: doc.timezone ?? '',
    details: doc.details ?? '',
    status: doc.status ?? 'new',
    adminNotes: doc.adminNotes ?? '',
    source: doc.source ?? 'contact-form',
    isArchived: Boolean(doc.isArchived),
    isRead: Boolean(doc.isRead),
    statusUpdatedAt: doc.statusUpdatedAt
      ? new Date(doc.statusUpdatedAt).toISOString()
      : null,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

function serializeMessage(
  doc: Partial<IMessage> & { _id: unknown }
): MessageDTO {
  return {
    id: String(doc._id),
    name: doc.name ?? '',
    email: doc.email ?? '',
    subject: doc.subject ?? '(No subject)',
    message: doc.message ?? '',
    isRead: Boolean(doc.isRead),
    isArchived: Boolean(doc.isArchived),
    createdAt: doc.createdAt
      ? new Date(doc.createdAt).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt).toISOString()
      : new Date().toISOString(),
  };
}

function buildQuotationFilter(
  status?: string,
  q?: string
): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  if (status === 'archived') {
    filter.isArchived = true;
  } else {
    filter.isArchived = false;
    if (
      status === 'new' ||
      status === 'contacted' ||
      status === 'in_discussion' ||
      status === 'won' ||
      status === 'lost'
    ) {
      filter.status = status;
    }
  }

  const trimmedQuery = q?.trim() ?? '';
  if (trimmedQuery) {
    const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { company: regex }];
  }

  return filter;
}

export async function listQuotations(params?: {
  status?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedQuotationsResult> {
  await connectDB();

  const pageSize = Math.max(
    1,
    Math.min(params?.pageSize ?? DEFAULT_PAGE_SIZE, 100)
  );
  const requestedPage = Math.max(1, Math.floor(params?.page ?? 1));
  const filter = buildQuotationFilter(params?.status, params?.q);

  const [total, statusAgg] = await Promise.all([
    Quotation.countDocuments(filter),
    Quotation.aggregate<{
      _id: { status: QuotationStatus; isArchived: boolean };
      count: number;
    }>([
      {
        $group: {
          _id: { status: '$status', isArchived: '$isArchived' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const counts: QuotationTabCounts = {
    all: 0,
    new: 0,
    contacted: 0,
    in_discussion: 0,
    won: 0,
    lost: 0,
    archived: 0,
  };

  for (const row of statusAgg) {
    if (row._id.isArchived) {
      counts.archived += row.count;
    } else {
      counts.all += row.count;
      if (row._id.status in counts) {
        counts[row._id.status] += row.count;
      }
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(requestedPage, totalPages);
  const skip = (safePage - 1) * pageSize;

  const docs = await Quotation.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(pageSize)
    .lean();

  return {
    items: docs.map((d) => serializeQuotation(d)),
    total,
    page: safePage,
    pageSize,
    totalPages,
    counts,
  };
}

export async function listQuotationsForExport(params?: {
  status?: string;
  q?: string;
}): Promise<QuotationDTO[]> {
  await connectDB();
  const filter = buildQuotationFilter(params?.status, params?.q);
  const docs = await Quotation.find(filter)
    .sort({ createdAt: -1 })
    .limit(5000)
    .lean();
  return docs.map((d) => serializeQuotation(d));
}

export async function getQuotationById(
  id: string
): Promise<QuotationDTO | null> {
  const trimmed = id?.trim();
  if (!trimmed || !mongoose.isValidObjectId(trimmed)) {
    return null;
  }

  await connectDB();
  const doc = await Quotation.findById(trimmed).lean();
  if (!doc) return null;
  return serializeQuotation(doc);
}

export async function countNewQuotations(): Promise<number> {
  try {
    await connectDB();
    return await Quotation.countDocuments({
      isArchived: false,
      isRead: false,
    });
  } catch {
    return 0;
  }
}

export async function listMessages(params?: {
  tab?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedMessagesResult> {
  await connectDB();

  const pageSize = Math.max(
    1,
    Math.min(params?.pageSize ?? DEFAULT_PAGE_SIZE, 100)
  );
  const requestedPage = Math.max(1, Math.floor(params?.page ?? 1));

  const filter: Record<string, unknown> = {};
  if (params?.tab === 'archived') {
    filter.isArchived = true;
  } else if (params?.tab === 'unread') {
    filter.isArchived = false;
    filter.isRead = false;
  } else {
    filter.isArchived = false;
  }

  const trimmedQuery = params?.q?.trim() ?? '';
  if (trimmedQuery) {
    const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
      { subject: regex },
      { message: regex },
    ];
  }

  const [total, tabAgg] = await Promise.all([
    Message.countDocuments(filter),
    Message.aggregate<{
      _id: { isRead: boolean; isArchived: boolean };
      count: number;
    }>([
      {
        $group: {
          _id: { isRead: '$isRead', isArchived: '$isArchived' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const counts: MessageTabCounts = {
    all: 0,
    unread: 0,
    archived: 0,
  };

  for (const row of tabAgg) {
    if (row._id.isArchived) {
      counts.archived += row.count;
    } else {
      counts.all += row.count;
      if (!row._id.isRead) {
        counts.unread += row.count;
      }
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(requestedPage, totalPages);
  const skip = (safePage - 1) * pageSize;

  const docs = await Message.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(pageSize)
    .lean();

  return {
    items: docs.map((d) => serializeMessage(d)),
    total,
    page: safePage,
    pageSize,
    totalPages,
    counts,
  };
}

export async function getMessageById(id: string): Promise<MessageDTO | null> {
  const trimmed = id?.trim();
  if (!trimmed || !mongoose.isValidObjectId(trimmed)) {
    return null;
  }

  await connectDB();
  const doc = await Message.findById(trimmed).lean();
  if (!doc) return null;
  return serializeMessage(doc);
}

export async function countUnreadMessages(): Promise<number> {
  try {
    await connectDB();
    return await Message.countDocuments({
      isArchived: false,
      isRead: false,
    });
  } catch {
    return 0;
  }
}

