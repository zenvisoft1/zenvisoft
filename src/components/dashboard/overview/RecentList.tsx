import React from 'react';
import Link from 'next/link';
import { ArrowRight, FileSpreadsheet, Mail } from 'lucide-react';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import type {
  RecentMessageItem,
  RecentQuotationItem,
} from '@/lib/data/overview';
import { formatRelativeTime } from '@/lib/format';
import { cn } from '@/lib/utils';

export function RecentQuotationsList({
  items,
}: {
  items: RecentQuotationItem[];
}) {
  return (
    <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 sm:p-6 flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white">
            Recent quotations
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Latest 5 inquiries from your contact form
          </p>
        </div>

        <Link
          href="/dashboard/quotations"
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No quotations yet"
          description="Incoming project inquiries will appear here."
          icon={FileSpreadsheet}
          className="flex-1 py-10 bg-console-surface/50"
        />
      ) : (
        <div className="divide-y divide-console-border/70">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/dashboard/quotations/${item.id}`}
              className="py-3 flex items-center justify-between gap-3 hover:bg-white/[0.02] -mx-2 px-2 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {!item.isRead ? (
                  <span
                    aria-label="Unread"
                    className="mt-1.5 w-2 h-2 rounded-full bg-blue-400 shrink-0"
                  />
                ) : (
                  <span className="mt-1.5 w-2 h-2 shrink-0" />
                )}
                <div className="min-w-0">
                  <p
                    className={cn(
                      'text-sm truncate',
                      !item.isRead
                        ? 'font-bold text-white'
                        : 'font-semibold text-slate-200'
                    )}
                  >
                    {item.fullName}
                  </p>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {item.service}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                <StatusBadge variant={item.status} />
                <span
                  suppressHydrationWarning
                  className="text-[11px] text-slate-500"
                >
                  {formatRelativeTime(item.createdAt)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function RecentMessagesList({
  items,
}: {
  items: RecentMessageItem[];
}) {
  return (
    <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 sm:p-6 flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white">
            Recent messages
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Latest 5 direct questions from visitors
          </p>
        </div>

        <Link
          href="/dashboard/messages"
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No messages yet"
          description="Direct questions from visitors will appear here."
          icon={Mail}
          className="flex-1 py-10 bg-console-surface/50"
        />
      ) : (
        <div className="divide-y divide-console-border/70">
          {items.map((msg) => (
            <Link
              key={msg.id}
              href={`/dashboard/messages?selected=${encodeURIComponent(msg.id)}`}
              className="py-3 flex items-center justify-between gap-3 hover:bg-white/[0.02] -mx-2 px-2 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {!msg.isRead ? (
                  <span
                    aria-label="Unread message"
                    className="mt-1.5 w-2 h-2 rounded-full bg-blue-400 shadow-sm shadow-blue-400/70 shrink-0"
                  />
                ) : (
                  <span className="mt-1.5 w-2 h-2 shrink-0" />
                )}
                <div className="min-w-0">
                  <p
                    className={cn(
                      'text-sm truncate',
                      !msg.isRead
                        ? 'font-bold text-white'
                        : 'font-semibold text-slate-200'
                    )}
                  >
                    {msg.subject}
                  </p>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {msg.name} • {msg.email}
                  </p>
                </div>
              </div>

              <span
                suppressHydrationWarning
                className="text-[11px] text-slate-500 shrink-0"
              >
                {formatRelativeTime(msg.createdAt)}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

