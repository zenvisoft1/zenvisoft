import React from 'react';
import { cn } from '@/lib/utils';

export type StatusBadgeVariant =
  | 'new'
  | 'contacted'
  | 'in_discussion'
  | 'won'
  | 'lost'
  | 'published'
  | 'draft'
  | 'active'
  | 'inactive'
  | 'admin'
  | 'editor'
  | 'unread'
  | 'read';

const VARIANT_STYLES: Record<StatusBadgeVariant, string> = {
  new: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  contacted: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  in_discussion: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  won: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  lost: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  published: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  draft: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  inactive: 'bg-slate-500/15 text-slate-400 border-slate-600/30',
  admin: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  editor: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  unread: 'bg-blue-500/20 text-blue-200 border-blue-400/40',
  read: 'bg-slate-500/15 text-slate-400 border-slate-600/30',
};

const DEFAULT_LABELS: Record<StatusBadgeVariant, string> = {
  new: 'New',
  contacted: 'Contacted',
  in_discussion: 'In Discussion',
  won: 'Won',
  lost: 'Lost',
  published: 'Published',
  draft: 'Draft',
  active: 'Active',
  inactive: 'Inactive',
  admin: 'Admin',
  editor: 'Editor',
  unread: 'Unread',
  read: 'Read',
};

export interface StatusBadgeProps {
  variant: StatusBadgeVariant;
  label?: string;
  className?: string;
}

export function StatusBadge({ variant, label, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border whitespace-nowrap',
        VARIANT_STYLES[variant],
        className
      )}
    >
      {label ?? DEFAULT_LABELS[variant]}
    </span>
  );
}

