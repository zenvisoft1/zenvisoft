import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileSpreadsheet,
  Search,
} from 'lucide-react';
import {
  DataTableShell,
  EmptyState,
  PageHeader,
  StatusBadge,
} from '@/components/dashboard';
import { requireAdmin } from '@/lib/auth';
import {
  listQuotations,
  type QuotationFilterTab,
  type QuotationTabCounts,
} from '@/lib/data/inbox';
import { formatRelativeTime, formatShortDate } from '@/lib/time';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Quotations',
};

const FILTER_TABS: ReadonlyArray<{
  key: QuotationFilterTab;
  label: string;
}> = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'in_discussion', label: 'In Discussion' },
  { key: 'won', label: 'Won' },
  { key: 'lost', label: 'Lost' },
  { key: 'archived', label: 'Archived' },
];

function buildQuotationsHref(params: {
  status?: string;
  q?: string;
  page?: number;
}): string {
  const sp = new URLSearchParams();
  if (params.status && params.status !== 'all') {
    sp.set('status', params.status);
  }
  if (params.q?.trim()) {
    sp.set('q', params.q.trim());
  }
  if (params.page && params.page > 1) {
    sp.set('page', String(params.page));
  }
  const qs = sp.toString();
  return qs ? `/dashboard/quotations?${qs}` : '/dashboard/quotations';
}

export default async function DashboardQuotationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;

  const activeStatus: QuotationFilterTab =
    params.status &&
    FILTER_TABS.some((tab) => tab.key === params.status)
      ? (params.status as QuotationFilterTab)
      : 'all';

  const searchQuery = typeof params.q === 'string' ? params.q.trim() : '';
  const currentPage = Math.max(1, Number(params.page) || 1);

  const result = await listQuotations({
    status: activeStatus,
    q: searchQuery,
    page: currentPage,
    pageSize: 20,
  });

  const exportParams = new URLSearchParams();
  if (activeStatus !== 'all') exportParams.set('status', activeStatus);
  if (searchQuery) exportParams.set('q', searchQuery);
  const exportHref = `/api/quotations/export${
    exportParams.toString() ? `?${exportParams.toString()}` : ''
  }`;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quotations"
        description="Requests from your contact form."
        action={
          <a
            href={exportHref}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-console-border bg-console-card hover:bg-console-card-hover text-xs sm:text-sm font-semibold text-slate-200 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export CSV</span>
          </a>
        }
      />

      {/* Filter Tabs + Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <nav
          aria-label="Filter quotations by status"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeStatus === tab.key;
            const count = result.counts[tab.key as keyof QuotationTabCounts];

            return (
              <Link
                key={tab.key}
                href={buildQuotationsHref({
                  status: tab.key,
                  q: searchQuery,
                  page: 1,
                })}
                className={cn(
                  'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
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
          action="/dashboard/quotations"
          method="get"
          className="flex items-center gap-2 w-full lg:w-80 shrink-0"
        >
          {activeStatus !== 'all' && (
            <input type="hidden" name="status" value={activeStatus} />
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
              placeholder="Search name, email, company..."
              aria-label="Search quotations"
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

      {/* Empty State or Table + Mobile Cards */}
      {result.items.length === 0 ? (
        <EmptyState
          title="No quotation requests found"
          description={
            searchQuery
              ? `No requests matched "${searchQuery}" in this tab.`
              : 'New client inquiries submitted through /contact will appear here.'
          }
          icon={FileSpreadsheet}
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block">
            <DataTableShell
              columns={[
                { key: 'received', header: 'Received' },
                { key: 'client', header: 'Client' },
                { key: 'service', header: 'Service' },
                { key: 'budget', header: 'Budget' },
                { key: 'timeline', header: 'Timeline' },
                { key: 'status', header: 'Status' },
                { key: 'actions', header: 'Actions', className: 'text-right' },
              ]}
            >
              {result.items.map((item) => (
                <tr
                  key={item.id}
                  className={cn(
                    'hover:bg-white/[0.03] transition-colors',
                    !item.isRead && 'bg-blue-500/[0.04]'
                  )}
                >
                  {/* Received */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    <p
                      suppressHydrationWarning
                      className="text-xs font-semibold text-slate-200"
                    >
                      {formatRelativeTime(item.createdAt)}
                    </p>
                    <p
                      suppressHydrationWarning
                      className="text-[11px] text-slate-500 mt-0.5"
                    >
                      {formatShortDate(item.createdAt)}
                    </p>
                  </td>

                  {/* Client + Unread Dot */}
                  <td className="px-5 py-4">
                    <div className="flex items-start gap-2.5 min-w-[180px]">
                      {!item.isRead ? (
                        <span
                          aria-label="Unread request"
                          title="Unread"
                          className="mt-1.5 w-2 h-2 rounded-full bg-blue-400 shadow-sm shadow-blue-400/70 shrink-0"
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
                          {item.company || item.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Service */}
                  <td className="px-5 py-4 max-w-[220px]">
                    <span className="text-xs font-medium text-slate-200 line-clamp-1">
                      {item.service}
                    </span>
                  </td>

                  {/* Budget */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="text-xs text-slate-300">
                      {item.budget || '—'}
                    </span>
                  </td>

                  {/* Timeline */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span className="text-xs text-slate-300">
                      {item.timeline || '—'}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-5 py-4 whitespace-nowrap">
                    <StatusBadge variant={item.status} />
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <Link
                      href={`/dashboard/quotations/${item.id}`}
                      className="h-8 px-3.5 rounded-lg border border-console-border bg-console-surface hover:bg-white/[0.06] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>View</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </DataTableShell>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden flex flex-col gap-3.5">
            {result.items.map((item) => (
              <Link
                key={item.id}
                href={`/dashboard/quotations/${item.id}`}
                className={cn(
                  'rounded-2xl border border-console-border bg-console-card/90 p-4 space-y-3 block hover:border-blue-500/40 transition-colors',
                  !item.isRead && 'border-blue-500/35 bg-blue-500/[0.05]'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {!item.isRead && (
                      <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">
                        {item.fullName}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {item.company || item.email}
                      </p>
                    </div>
                  </div>
                  <StatusBadge variant={item.status} />
                </div>

                <p className="text-xs font-semibold text-blue-300">
                  {item.service}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-2 border-t border-console-border">
                  <span>
                    {item.budget || 'No budget set'} •{' '}
                    {item.timeline || 'Flexible'}
                  </span>
                  <span suppressHydrationWarning>
                    {formatRelativeTime(item.createdAt)}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* URL-Driven Pagination */}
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
                    href={buildQuotationsHref({
                      status: activeStatus,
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
                    href={buildQuotationsHref({
                      status: activeStatus,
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
        </>
      )}
    </div>
  );
}
