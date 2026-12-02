import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  FolderKanban,
  Layers,
  Mail,
  MessageSquareQuote,
  Percent,
  Plus,
  Settings,
  TrendingUp,
  Users,
} from 'lucide-react';
import { EmptyState } from '@/components/dashboard/EmptyState';
import {
  ChecklistCard,
  MiniBarChart,
  PipelineBar,
  RecentMessagesList,
  RecentQuotationsList,
  StatCard,
} from '@/components/dashboard/overview';
import { requireAdmin } from '@/lib/auth';
import {
  getOverviewStats,
  getRecentMessages,
  getRecentQuotations,
  getSetupChecklist,
  type OverviewStatsDTO,
  type RecentMessageItem,
  type RecentQuotationItem,
  type SetupChecklistItem,
} from '@/lib/data/overview';
import {
  DEFAULT_TIME_ZONE,
  formatDate,
  formatPercentChange,
} from '@/lib/format';

export const metadata: Metadata = {
  title: 'Overview',
};

type SafeResult<T> = { ok: true; data: T } | { ok: false };

async function loadSafely<T>(fn: () => Promise<T>): Promise<SafeResult<T>> {
  try {
    const data = await fn();
    return { ok: true, data };
  } catch (error) {
    console.error(
      '[Dashboard Overview Query Error]:',
      error instanceof Error ? error.name : 'UnknownError'
    );
    return { ok: false };
  }
}

function CardLoadError({ title }: { title: string }) {
  return (
    <div className="rounded-2xl border border-rose-500/25 bg-console-card/85 p-6 flex items-center gap-3 text-slate-300">
      <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" aria-hidden="true" />
      <div>
        <p className="text-sm font-bold text-white">{title}</p>
        <p className="text-xs text-slate-400 mt-0.5">Could not load</p>
      </div>
    </div>
  );
}

function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-2xl border border-console-border bg-console-card/60 animate-pulse ${className ?? 'h-48'}`}
    />
  );
}

async function AllSetHeaderBadge({
  checklistPromise,
}: {
  checklistPromise: Promise<SafeResult<SetupChecklistItem[]>>;
}) {
  const res = await checklistPromise;
  if (!res.ok || res.data.length === 0) return null;
  const allDone = res.data.every((item) => item.done);
  if (!allDone) return null;

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
      <span>All set</span>
    </span>
  );
}

async function OverdueAndStatCardsSection({
  statsPromise,
}: {
  statsPromise: Promise<SafeResult<OverviewStatsDTO>>;
}) {
  const res = await statsPromise;
  if (!res.ok) {
    return <CardLoadError title="Key metrics" />;
  }

  const stats = res.data;
  const monthTrend = formatPercentChange(
    stats.quotationsThisMonth,
    stats.quotationsLastMonth
  );

  const monthTone =
    monthTrend.direction === 'up' || monthTrend.direction === 'new'
      ? 'positive'
      : monthTrend.direction === 'down'
        ? 'negative'
        : 'neutral';

  return (
    <div className="space-y-5">
      {/* b) Overdue Alert Strip (hidden when 0) */}
      {stats.overdue > 0 && (
        <Link
          href="/dashboard/quotations?status=new"
          className="rounded-2xl border border-amber-500/35 bg-amber-500/10 hover:bg-amber-500/15 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle
              className="w-5 h-5 text-amber-300 shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs sm:text-sm font-semibold text-amber-100">
              {stats.overdue}{' '}
              {stats.overdue === 1
                ? 'quotation has waited more than 48 hours'
                : 'quotations have waited more than 48 hours'}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
            <span>Review now</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </Link>
      )}

      {/* c) 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="New quotations"
          value={stats.newQuotations}
          subtext={
            stats.newQuotations > 0
              ? 'Awaiting initial response'
              : 'Inbox caught up'
          }
          subtextTone={stats.newQuotations > 0 ? 'accent' : 'neutral'}
          showUnreadDot={stats.newQuotations > 0}
          href="/dashboard/quotations?status=new"
          icon={FileSpreadsheet}
        />

        <StatCard
          label="Unread messages"
          value={stats.unreadMessages}
          subtext={
            stats.unreadMessages > 0
              ? 'Direct questions waiting'
              : 'All messages read'
          }
          subtextTone={stats.unreadMessages > 0 ? 'accent' : 'neutral'}
          showUnreadDot={stats.unreadMessages > 0}
          href="/dashboard/messages?tab=unread"
          icon={Mail}
        />

        <StatCard
          label="This month's inquiries"
          value={stats.quotationsThisMonth}
          subtext={monthTrend.label}
          subtextTone={monthTone}
          href="/dashboard/quotations"
          icon={TrendingUp}
        />

        <StatCard
          label="Conversion rate"
          value={
            stats.conversionRate !== null
              ? `${stats.conversionRate.toFixed(1)}%`
              : 'No data yet'
          }
          subtext={`${stats.wonCount} won • ${stats.lostCount} lost`}
          subtextTone={
            stats.conversionRate !== null && stats.conversionRate >= 50
              ? 'positive'
              : 'neutral'
          }
          href="/dashboard/quotations?status=won"
          icon={Percent}
        />
      </div>
    </div>
  );
}

async function ChartAndPipelineSection({
  statsPromise,
}: {
  statsPromise: Promise<SafeResult<OverviewStatsDTO>>;
}) {
  const res = await statsPromise;
  if (!res.ok) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <CardLoadError title="Inquiries, last 30 days" />
        </div>
        <div className="lg:col-span-4">
          <CardLoadError title="Pipeline" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-8 min-w-0">
        <MiniBarChart data={res.data.dailyQuotations} />
      </div>
      <div className="lg:col-span-4">
        <PipelineBar pipeline={res.data.pipeline} />
      </div>
    </div>
  );
}

async function RecentActivitySection({
  quotationsPromise,
  messagesPromise,
}: {
  quotationsPromise: Promise<SafeResult<RecentQuotationItem[]>>;
  messagesPromise: Promise<SafeResult<RecentMessageItem[]>>;
}) {
  const [quotationsRes, messagesRes] = await Promise.all([
    quotationsPromise,
    messagesPromise,
  ]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {quotationsRes.ok ? (
        <RecentQuotationsList items={quotationsRes.data} />
      ) : (
        <CardLoadError title="Recent quotations" />
      )}

      {messagesRes.ok ? (
        <RecentMessagesList items={messagesRes.data} />
      ) : (
        <CardLoadError title="Recent messages" />
      )}
    </div>
  );
}

async function ServicesAndContentSection({
  statsPromise,
}: {
  statsPromise: Promise<SafeResult<OverviewStatsDTO>>;
}) {
  const res = await statsPromise;
  if (!res.ok) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CardLoadError title="Top requested services" />
        <CardLoadError title="Website content" />
      </div>
    );
  }

  const { topServices, content } = res.data;
  const maxServiceCount = topServices.reduce(
    (max, item) => (item.count > max ? item.count : max),
    0
  );

  const contentRows = [
    {
      label: 'Services',
      icon: Layers,
      primaryLabel: `${content.services.published} published`,
      secondaryLabel: `${content.services.draft} draft`,
      listHref: '/dashboard/services',
      newHref: '/dashboard/services/new',
    },
    {
      label: 'Case Studies',
      icon: FolderKanban,
      primaryLabel: `${content.projects.published} published`,
      secondaryLabel: `${content.projects.draft} draft`,
      listHref: '/dashboard/projects',
      newHref: '/dashboard/projects/new',
    },
    {
      label: 'Team Members',
      icon: Users,
      primaryLabel: `${content.team.visible} visible`,
      secondaryLabel: `${content.team.hidden} hidden`,
      listHref: '/dashboard/team',
      newHref: '/dashboard/team/new',
    },
    {
      label: 'Client Reviews',
      icon: MessageSquareQuote,
      primaryLabel: `${content.reviews.visible} visible`,
      secondaryLabel:
        content.reviews.withoutPermission > 0
          ? `${content.reviews.hidden} hidden (${content.reviews.withoutPermission} awaiting permission)`
          : `${content.reviews.hidden} hidden`,
      listHref: '/dashboard/reviews',
      newHref: '/dashboard/reviews/new',
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: Top Requested Services (90d) */}
      <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 sm:p-6 flex flex-col gap-4">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white">
            Top requested services
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Most requested capabilities over the last 90 days
          </p>
        </div>

        {topServices.length === 0 ? (
          <EmptyState
            title="No service demand data yet"
            description="Service breakdown will populate as visitors submit quotation requests."
            icon={Layers}
            className="flex-1 py-10 bg-console-surface/50"
          />
        ) : (
          <div className="space-y-3.5 pt-1">
            {topServices.map((row) => {
              const widthPct =
                maxServiceCount > 0
                  ? Math.max(8, Math.round((row.count / maxServiceCount) * 100))
                  : 0;

              return (
                <div key={row.service} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-semibold text-slate-200 truncate">
                      {row.service}
                    </span>
                    <span className="font-bold text-blue-300 tabular-nums shrink-0">
                      {row.count}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#1d4ed8] to-[#3b82f6]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Website Content Summary */}
      <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white">
            Website content
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Published vs draft inventory across public collections
          </p>
        </div>

        <div className="divide-y divide-console-border/70">
          {contentRows.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="py-3 flex items-center justify-between gap-3"
              >
                <Link
                  href={item.listHref}
                  className="flex items-center gap-3 min-w-0 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white group-hover:text-blue-300 transition-colors truncate">
                      {item.label}
                    </p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      <span className="text-emerald-300 font-semibold">
                        {item.primaryLabel}
                      </span>{' '}
                      • {item.secondaryLabel}
                    </p>
                  </div>
                </Link>

                <Link
                  href={item.newHref}
                  className="h-8 px-3 rounded-lg border border-console-border bg-console-surface hover:bg-white/[0.06] text-xs font-semibold text-slate-200 inline-flex items-center gap-1 shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add</span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

async function SetupChecklistSection({
  checklistPromise,
}: {
  checklistPromise: Promise<SafeResult<SetupChecklistItem[]>>;
}) {
  const res = await checklistPromise;
  if (!res.ok) {
    return <CardLoadError title="Setup checklist" />;
  }
  return <ChecklistCard items={res.data} />;
}

const QUICK_ACTIONS = [
  {
    label: 'Add Service',
    href: '/dashboard/services/new',
    icon: Layers,
    external: false,
  },
  {
    label: 'Add Case Study',
    href: '/dashboard/projects/new',
    icon: FolderKanban,
    external: false,
  },
  {
    label: 'Add Team Member',
    href: '/dashboard/team/new',
    icon: Users,
    external: false,
  },
  {
    label: 'Add Review',
    href: '/dashboard/reviews/new',
    icon: MessageSquareQuote,
    external: false,
  },
  {
    label: 'Site Settings',
    href: '/dashboard/settings',
    icon: Settings,
    external: false,
  },
  {
    label: 'View public site',
    href: '/',
    icon: ExternalLink,
    external: true,
  },
] as const;

export default async function DashboardOverviewPage() {
  const admin = await requireAdmin();
  const firstName = admin.name.trim().split(/\s+/)[0] || 'Admin';
  const todayFormatted = formatDate(new Date(), {
    timeZone: DEFAULT_TIME_ZONE,
    includeWeekday: true,
  });

  // Launch all overview data queries concurrently
  const statsPromise = loadSafely(() => getOverviewStats());
  const recentQuotationsPromise = loadSafely(() => getRecentQuotations(5));
  const recentMessagesPromise = loadSafely(() => getRecentMessages(5));
  const checklistPromise = loadSafely(() => getSetupChecklist());
  void Promise.all([
    statsPromise,
    recentQuotationsPromise,
    recentMessagesPromise,
    checklistPromise,
  ]);

  return (
    <div className="space-y-6">
      {/* a) Greeting Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Welcome back, {firstName}
            </h1>
            <Suspense fallback={null}>
              <AllSetHeaderBadge checklistPromise={checklistPromise} />
            </Suspense>
          </div>

          <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-400">
            <CalendarDays className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
            <span>{todayFormatted} (Asia/Dhaka)</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/dashboard/quotations?status=new"
            className="h-10 px-4 rounded-xl border border-console-border bg-console-card hover:bg-console-card-hover text-xs sm:text-sm font-semibold text-slate-200 hover:text-white inline-flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <FileSpreadsheet className="w-4 h-4 text-blue-400" aria-hidden="true" />
            <span>View new quotations</span>
          </Link>

          <Link
            href="/dashboard/projects/new"
            className="h-10 px-4 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] hover:from-blue-600 hover:to-blue-500 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-blue-600/25 inline-flex items-center gap-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add case study</span>
          </Link>
        </div>
      </div>

      {/* b & c) Overdue Strip + 4 Stat Cards */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <SkeletonBlock className="h-32" />
            <SkeletonBlock className="h-32" />
            <SkeletonBlock className="h-32" />
            <SkeletonBlock className="h-32" />
          </div>
        }
      >
        <OverdueAndStatCardsSection statsPromise={statsPromise} />
      </Suspense>

      {/* d) 30-Day Bar Chart + Pipeline */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <SkeletonBlock className="lg:col-span-8 h-72" />
            <SkeletonBlock className="lg:col-span-4 h-72" />
          </div>
        }
      >
        <ChartAndPipelineSection statsPromise={statsPromise} />
      </Suspense>

      {/* e) Recent Quotations + Recent Messages */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SkeletonBlock className="h-80" />
            <SkeletonBlock className="h-80" />
          </div>
        }
      >
        <RecentActivitySection
          quotationsPromise={recentQuotationsPromise}
          messagesPromise={recentMessagesPromise}
        />
      </Suspense>

      {/* f) Top Requested Services + Website Content */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SkeletonBlock className="h-72" />
            <SkeletonBlock className="h-72" />
          </div>
        }
      >
        <ServicesAndContentSection statsPromise={statsPromise} />
      </Suspense>

      {/* g) Setup Checklist */}
      <Suspense fallback={<SkeletonBlock className="h-48" />}>
        <SetupChecklistSection checklistPromise={checklistPromise} />
      </Suspense>

      {/* h) Quick Actions Row */}
      <section className="rounded-2xl border border-console-border bg-console-card/85 p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white">
            Quick actions
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Shortcuts to publish new content and manage global settings
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            if (action.external) {
              return (
                <a
                  key={action.label}
                  href={action.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-console-border bg-console-surface hover:bg-white/[0.06] hover:border-blue-500/40 p-3.5 flex flex-col items-start gap-2.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-semibold text-slate-200">
                    {action.label}
                  </span>
                </a>
              );
            }

            return (
              <Link
                key={action.label}
                href={action.href}
                className="rounded-xl border border-console-border bg-console-surface hover:bg-white/[0.06] hover:border-blue-500/40 p-3.5 flex flex-col items-start gap-2.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="text-xs font-semibold text-slate-200">
                  {action.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
