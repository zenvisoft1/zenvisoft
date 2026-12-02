import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  label: string;
  value: string | number;
  subtext: string;
  subtextTone?: 'positive' | 'negative' | 'neutral' | 'accent';
  href: string;
  icon: LucideIcon;
  showUnreadDot?: boolean;
}

const TONE_CLASSES: Record<NonNullable<StatCardProps['subtextTone']>, string> =
  {
    positive: 'text-emerald-300',
    negative: 'text-rose-300',
    accent: 'text-blue-300',
    neutral: 'text-slate-400',
  };

export function StatCard({
  label,
  value,
  subtext,
  subtextTone = 'neutral',
  href,
  icon: Icon,
  showUnreadDot = false,
}: StatCardProps) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-console-border bg-console-card/85 hover:bg-console-card-hover hover:border-blue-500/40 p-5 flex flex-col justify-between gap-4 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-slate-400 truncate">
            {label}
          </span>
          {showUnreadDot && (
            <span
              aria-label="Unread items"
              className="w-2 h-2 rounded-full bg-blue-400 shadow-sm shadow-blue-400/80 shrink-0"
            />
          )}
        </div>

        <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-500 flex items-center justify-center transition-colors shrink-0">
          <Icon className="w-4 h-4" aria-hidden="true" />
        </div>
      </div>

      <div className="space-y-1">
        <p className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white tabular-nums">
          {value}
        </p>
        <div className="flex items-center justify-between gap-2">
          <span className={cn('text-xs font-medium truncate', TONE_CLASSES[subtextTone])}>
            {subtext}
          </span>
          <ArrowUpRight
            className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
            aria-hidden="true"
          />
        </div>
      </div>
    </Link>
  );
}

