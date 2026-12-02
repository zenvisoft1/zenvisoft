import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { PageHeader } from '@/components/dashboard';
import { MessagesList } from '@/components/dashboard/messages/MessagesList';
import { requireAdmin } from '@/lib/auth';
import {
  listMessages,
  type MessageFilterTab,
  type MessageTabCounts,
} from '@/lib/data/inbox';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Messages',
};

const MESSAGE_TABS: ReadonlyArray<{ key: MessageFilterTab; label: string }> = [
  { key: 'unread', label: 'Unread' },
  { key: 'all', label: 'All' },
  { key: 'archived', label: 'Archived' },
];

function buildMessagesHref(params: {
  tab?: string;
  q?: string;
  page?: number;
}): string {
  const sp = new URLSearchParams();
  if (params.tab && params.tab !== 'all') {
    sp.set('tab', params.tab);
  }
  if (params.q?.trim()) {
    sp.set('q', params.q.trim());
  }
  if (params.page && params.page > 1) {
    sp.set('page', String(params.page));
  }
  const qs = sp.toString();
  return qs ? `/dashboard/messages?${qs}` : '/dashboard/messages';
}

export default async function DashboardMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    q?: string;
    page?: string;
    selected?: string;
  }>;
}) {
  await requireAdmin();
  const params = await searchParams;

  const activeTab: MessageFilterTab =
    params.tab === 'unread' || params.tab === 'archived' ? params.tab : 'all';

  const searchQuery = typeof params.q === 'string' ? params.q.trim() : '';
  const currentPage = Math.max(1, Number(params.page) || 1);
  const selectedId =
    typeof params.selected === 'string' ? params.selected : undefined;

  const result = await listMessages({
    tab: activeTab,
    q: searchQuery,
    page: currentPage,
    pageSize: 20,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        description="Direct questions and inquiries from your website visitors."
      />

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <nav
          aria-label="Filter messages"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {MESSAGE_TABS.map((tab) => {
            const active = activeTab === tab.key;
            const count = result.counts[tab.key as keyof MessageTabCounts];

            return (
              <Link
                key={tab.key}
                href={buildMessagesHref({
                  tab: tab.key,
                  q: searchQuery,
                  page: 1,
                })}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
                  active
                    ? 'bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] border-blue-500 text-white shadow-md shadow-blue-600/20'
                    : 'bg-console-card border-console-border text-slate-400 hover:text-white hover:bg-console-card-hover'
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums',
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-800/90 text-slate-300'
                  )}
                >
                  {count}
                </span>
              </Link>
            );
          })}
        </nav>

        <form
          action="/dashboard/messages"
          method="get"
          className="flex items-center gap-2 w-full sm:w-80 shrink-0"
        >
          {activeTab !== 'all' && (
            <input type="hidden" name="tab" value={activeTab} />
          )}
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="search"
              name="q"
              defaultValue={searchQuery}
              placeholder="Search sender, subject..."
              aria-label="Search messages"
              className="h-10 w-full rounded-xl border border-console-border bg-[#071430] pl-10 pr-3.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-3.5 rounded-xl border border-console-border bg-console-card hover:bg-console-card-hover text-xs font-semibold text-slate-200 cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      <MessagesList
        messages={result.items}
        initialSelectedId={selectedId}
      />

      {result.totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 pt-2">
          <p className="text-xs text-slate-400">
            Page <span className="font-semibold text-white">{result.page}</span>{' '}
            of{' '}
            <span className="font-semibold text-white">
              {result.totalPages}
            </span>{' '}
            ({result.total} total)
          </p>

          <div className="inline-flex items-center gap-2">
            {result.page > 1 && (
              <Link
                href={buildMessagesHref({
                  tab: activeTab,
                  q: searchQuery,
                  page: result.page - 1,
                })}
                className="h-9 px-3 rounded-xl border border-console-border bg-console-card hover:bg-console-card-hover text-xs font-semibold text-slate-200 inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous</span>
              </Link>
            )}

            {result.page < result.totalPages && (
              <Link
                href={buildMessagesHref({
                  tab: activeTab,
                  q: searchQuery,
                  page: result.page + 1,
                })}
                className="h-9 px-3 rounded-xl border border-console-border bg-console-card hover:bg-console-card-hover text-xs font-semibold text-slate-200 inline-flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
