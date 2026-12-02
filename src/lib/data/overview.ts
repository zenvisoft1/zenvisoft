import { cache } from 'react';
import { connectDB } from '@/lib/db';
import {
  DEFAULT_TIME_ZONE,
  formatDayKeyInTimeZone,
  formatShortDayLabel,
} from '@/lib/format';
import { Message } from '@/models/Message';
import { Project } from '@/models/Project';
import { Quotation } from '@/models/Quotation';
import { Review } from '@/models/Review';
import { Service } from '@/models/Service';
import { SiteSettings } from '@/models/SiteSettings';
import { TeamMember } from '@/models/TeamMember';
import type { QuotationStatus } from '@/types';

export interface DailyQuotationPoint {
  date: string; // YYYY-MM-DD in Asia/Dhaka
  label: string; // e.g. "Nov 15"
  count: number;
}

export interface TopServiceStat {
  service: string;
  count: number;
}

export interface OverviewPipelineCounts {
  new: number;
  contacted: number;
  in_discussion: number;
  won: number;
  lost: number;
}

export interface OverviewContentCounts {
  services: { published: number; draft: number };
  projects: { published: number; draft: number };
  team: { visible: number; hidden: number };
  reviews: { visible: number; hidden: number; withoutPermission: number };
}

export interface OverviewStatsDTO {
  newQuotations: number;
  unreadMessages: number;
  totalQuotations: number;
  quotationsThisMonth: number;
  quotationsLastMonth: number;
  wonCount: number;
  lostCount: number;
  /** Ratio 0..100 rounded to 1 decimal (won / (won + lost) * 100), or null when won + lost === 0 */
  conversionRate: number | null;
  pipeline: OverviewPipelineCounts;
  overdue: number;
  dailyQuotations: DailyQuotationPoint[];
  topServices: TopServiceStat[];
  content: OverviewContentCounts;
}

export interface RecentQuotationItem {
  id: string;
  fullName: string;
  service: string;
  status: QuotationStatus;
  isRead: boolean;
  createdAt: string;
}

export interface RecentMessageItem {
  id: string;
  name: string;
  email: string;
  subject: string;
  isRead: boolean;
  createdAt: string;
}

export interface SetupChecklistItem {
  id: string;
  label: string;
  done: boolean;
  href: string;
  hint: string;
}

function getDhakaMonthBoundaries(now: Date): {
  startOfThisMonth: Date;
  startOfLastMonth: Date;
} {
  const todayKey = formatDayKeyInTimeZone(now, DEFAULT_TIME_ZONE);
  const [yStr, mStr] = todayKey.split('-');
  const year = Number(yStr);
  const month = Number(mStr); // 1..12

  const mm = String(month).padStart(2, '0');
  const startOfThisMonth = new Date(`${year}-${mm}-01T00:00:00+06:00`);

  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevMm = String(prevMonth).padStart(2, '0');
  const startOfLastMonth = new Date(
    `${prevYear}-${prevMm}-01T00:00:00+06:00`
  );

  return { startOfThisMonth, startOfLastMonth };
}

function buildLast30DhakaDays(now: Date): {
  keys: string[];
  windowStart: Date;
} {
  const todayKey = formatDayKeyInTimeZone(now, DEFAULT_TIME_ZONE);
  const anchorNoon = new Date(`${todayKey}T12:00:00+06:00`);
  const keys: string[] = [];

  for (let offset = 29; offset >= 0; offset -= 1) {
    const d = new Date(anchorNoon.getTime() - offset * 24 * 60 * 60 * 1000);
    keys.push(formatDayKeyInTimeZone(d, DEFAULT_TIME_ZONE));
  }

  const firstKey = keys[0]!;
  const windowStart = new Date(`${firstKey}T00:00:00+06:00`);

  return { keys, windowStart };
}

export const getOverviewStats = cache(async (): Promise<OverviewStatsDTO> => {
  await connectDB();

  const now = new Date();
  const { startOfThisMonth, startOfLastMonth } = getDhakaMonthBoundaries(now);
  const { keys: last30DayKeys, windowStart: thirtyDaysStart } =
    buildLast30DhakaDays(now);
  const fortyEightHoursAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

  const [
    quotationFacets,
    unreadMessages,
    serviceGroups,
    projectGroups,
    teamGroups,
    reviewGroups,
  ] = await Promise.all([
    Quotation.aggregate<{
      byStatus: Array<{ _id: QuotationStatus; count: number }>;
      thisMonth: Array<{ count: number }>;
      lastMonth: Array<{ count: number }>;
      overdue: Array<{ count: number }>;
      daily: Array<{ _id: string; count: number }>;
      topServices: Array<{ _id: string; count: number }>;
    }>([
      {
        $facet: {
          byStatus: [
            { $match: { isArchived: false } },
            { $group: { _id: '$status', count: { $sum: 1 } } },
          ],
          thisMonth: [
            {
              $match: {
                isArchived: false,
                createdAt: { $gte: startOfThisMonth },
              },
            },
            { $count: 'count' },
          ],
          lastMonth: [
            {
              $match: {
                isArchived: false,
                createdAt: { $gte: startOfLastMonth, $lt: startOfThisMonth },
              },
            },
            { $count: 'count' },
          ],
          overdue: [
            {
              $match: {
                isArchived: false,
                status: 'new',
                createdAt: { $lt: fortyEightHoursAgo },
              },
            },
            { $count: 'count' },
          ],
          daily: [
            {
              $match: {
                isArchived: false,
                createdAt: { $gte: thirtyDaysStart },
              },
            },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: '%Y-%m-%d',
                    date: '$createdAt',
                    timezone: DEFAULT_TIME_ZONE,
                  },
                },
                count: { $sum: 1 },
              },
            },
          ],
          topServices: [
            {
              $match: {
                isArchived: false,
                createdAt: { $gte: ninetyDaysAgo },
                service: { $nin: ['', null] },
              },
            },
            { $group: { _id: '$service', count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
            { $limit: 5 },
          ],
        },
      },
    ]),
    Message.countDocuments({ isArchived: false, isRead: false }),
    Service.aggregate<{ _id: boolean; count: number }>([
      { $group: { _id: '$isPublished', count: { $sum: 1 } } },
    ]),
    Project.aggregate<{ _id: boolean; count: number }>([
      { $group: { _id: '$isPublished', count: { $sum: 1 } } },
    ]),
    TeamMember.aggregate<{ _id: boolean; count: number }>([
      { $group: { _id: '$isVisible', count: { $sum: 1 } } },
    ]),
    Review.aggregate<{
      _id: { isVisible: boolean; hasClientPermission: boolean };
      count: number;
    }>([
      {
        $group: {
          _id: {
            isVisible: '$isVisible',
            hasClientPermission: '$hasClientPermission',
          },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const qFacet = quotationFacets[0];

  const pipeline: OverviewPipelineCounts = {
    new: 0,
    contacted: 0,
    in_discussion: 0,
    won: 0,
    lost: 0,
  };

  let totalQuotations = 0;
  for (const row of qFacet?.byStatus ?? []) {
    totalQuotations += row.count;
    if (row._id in pipeline) {
      pipeline[row._id] = row.count;
    }
  }

  const wonCount = pipeline.won;
  const lostCount = pipeline.lost;
  const closedTotal = wonCount + lostCount;
  const conversionRate =
    closedTotal > 0
      ? Math.round((wonCount / closedTotal) * 1000) / 10
      : null;

  const dailyMap = new Map<string, number>();
  for (const d of qFacet?.daily ?? []) {
    dailyMap.set(d._id, d.count);
  }

  const dailyQuotations: DailyQuotationPoint[] = last30DayKeys.map((date) => ({
    date,
    label: formatShortDayLabel(date, DEFAULT_TIME_ZONE),
    count: dailyMap.get(date) ?? 0,
  }));

  const topServices: TopServiceStat[] = (qFacet?.topServices ?? []).map(
    (row) => ({
      service: row._id,
      count: row.count,
    })
  );

  const servicesContent = { published: 0, draft: 0 };
  for (const g of serviceGroups) {
    if (g._id) servicesContent.published += g.count;
    else servicesContent.draft += g.count;
  }

  const projectsContent = { published: 0, draft: 0 };
  for (const g of projectGroups) {
    if (g._id) projectsContent.published += g.count;
    else projectsContent.draft += g.count;
  }

  const teamContent = { visible: 0, hidden: 0 };
  for (const g of teamGroups) {
    if (g._id) teamContent.visible += g.count;
    else teamContent.hidden += g.count;
  }

  const reviewsContent = { visible: 0, hidden: 0, withoutPermission: 0 };
  for (const g of reviewGroups) {
    if (!g._id.hasClientPermission) {
      reviewsContent.withoutPermission += g.count;
    }
    if (g._id.isVisible && g._id.hasClientPermission) {
      reviewsContent.visible += g.count;
    } else {
      reviewsContent.hidden += g.count;
    }
  }

  return {
    newQuotations: pipeline.new,
    unreadMessages,
    totalQuotations,
    quotationsThisMonth: qFacet?.thisMonth[0]?.count ?? 0,
    quotationsLastMonth: qFacet?.lastMonth[0]?.count ?? 0,
    wonCount,
    lostCount,
    conversionRate,
    pipeline,
    overdue: qFacet?.overdue[0]?.count ?? 0,
    dailyQuotations,
    topServices,
    content: {
      services: servicesContent,
      projects: projectsContent,
      team: teamContent,
      reviews: reviewsContent,
    },
  };
});

export const getRecentQuotations = cache(
  async (limit = 5): Promise<RecentQuotationItem[]> => {
    await connectDB();
    const safeLimit = Math.max(1, Math.min(limit, 20));
    const docs = await Quotation.find({ isArchived: false })
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .select('fullName service status isRead createdAt')
      .lean();

    return docs.map((d) => ({
      id: String(d._id),
      fullName: d.fullName ?? '',
      service: d.service ?? '',
      status: d.status ?? 'new',
      isRead: Boolean(d.isRead),
      createdAt: d.createdAt
        ? new Date(d.createdAt).toISOString()
        : new Date().toISOString(),
    }));
  }
);

export const getRecentMessages = cache(
  async (limit = 5): Promise<RecentMessageItem[]> => {
    await connectDB();
    const safeLimit = Math.max(1, Math.min(limit, 20));
    const docs = await Message.find({ isArchived: false })
      .sort({ createdAt: -1 })
      .limit(safeLimit)
      .select('name email subject isRead createdAt')
      .lean();

    return docs.map((d) => ({
      id: String(d._id),
      name: d.name ?? '',
      email: d.email ?? '',
      subject: d.subject ?? '(No subject)',
      isRead: Boolean(d.isRead),
      createdAt: d.createdAt
        ? new Date(d.createdAt).toISOString()
        : new Date().toISOString(),
    }));
  }
);

function isNonPlaceholderEnv(val: string | undefined, placeholders: string[]): boolean {
  const trimmed = val?.trim() ?? '';
  if (!trimmed) return false;
  return !placeholders.includes(trimmed);
}

/**
 * Evaluates content & environment readiness returning STRICTLY boolean flags.
 * Never returns or exposes any environment variable value.
 */
export const getSetupChecklist = cache(
  async (): Promise<SetupChecklistItem[]> => {
    await connectDB();

    const [
      hasPublishedService,
      hasPublishedProject,
      hasVisibleTeam,
      hasVisibleReview,
      siteSettingsDoc,
    ] = await Promise.all([
      Service.exists({ isPublished: true }),
      Project.exists({ isPublished: true }),
      TeamMember.exists({ isVisible: true }),
      Review.exists({ isVisible: true, hasClientPermission: true }),
      SiteSettings.findOne({ singletonKey: 'default' })
        .select('email whatsappNumber')
        .lean(),
    ]);

    const hasSiteSettings = Boolean(
      siteSettingsDoc?.email?.trim() && siteSettingsDoc?.whatsappNumber?.trim()
    );

    const hasResendEnv = Boolean(
      isNonPlaceholderEnv(process.env.RESEND_API_KEY, [
        'your_resend_api_key',
        're_your_resend_api_key',
      ]) &&
        isNonPlaceholderEnv(process.env.CONTACT_TO_EMAIL, [
          'inbox@yourdomain.com',
        ])
    );

    const hasWhatsAppEnv = Boolean(
      isNonPlaceholderEnv(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER, [
        '8801XXXXXXXXX',
      ]) &&
        (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '').length ??
          0) >= 8
    );

    const hasCloudinaryEnv = Boolean(
      isNonPlaceholderEnv(process.env.CLOUDINARY_CLOUD_NAME, [
        'your_cloud_name',
      ]) &&
        isNonPlaceholderEnv(process.env.CLOUDINARY_API_KEY, [
          'your_cloudinary_api_key',
        ]) &&
        isNonPlaceholderEnv(process.env.CLOUDINARY_API_SECRET, [
          'your_cloudinary_api_secret',
        ])
    );

    const hasStrongAuthSecret = Boolean(
      (process.env.AUTH_SECRET?.trim().length ?? 0) >= 32 &&
        process.env.AUTH_SECRET?.trim() !==
          'replace_with_a_long_random_32_plus_char_secret'
    );

    return [
      {
        id: 'published-service',
        label: 'Publish at least 1 service',
        done: Boolean(hasPublishedService),
        href: '/dashboard/services',
        hint: 'Powers the Services page, navbar mega menu, and contact dropdown.',
      },
      {
        id: 'published-project',
        label: 'Publish at least 1 case study',
        done: Boolean(hasPublishedProject),
        href: '/dashboard/projects',
        hint: 'Showcases measurable engineering outcomes to prospective clients.',
      },
      {
        id: 'visible-team',
        label: 'Add at least 1 visible team member',
        done: Boolean(hasVisibleTeam),
        href: '/dashboard/team/new',
        hint: 'Displays leadership and engineering profiles on /team and /about.',
      },
      {
        id: 'visible-review',
        label: 'Publish at least 1 verified client review',
        done: Boolean(hasVisibleReview),
        href: '/dashboard/reviews/new',
        hint: 'Builds trust on the home page carousel and /reviews page.',
      },
      {
        id: 'site-settings',
        label: 'Complete Site Settings (email & WhatsApp)',
        done: hasSiteSettings,
        href: '/dashboard/settings',
        hint: 'Save your company contact email and WhatsApp number in Site Settings.',
      },
      {
        id: 'env-email',
        label: 'Configure Resend email notifications',
        done: hasResendEnv,
        href: '/dashboard/settings',
        hint: 'Set RESEND_API_KEY and CONTACT_TO_EMAIL on the server.',
      },
      {
        id: 'env-whatsapp',
        label: 'Configure public WhatsApp CTA number',
        done: hasWhatsAppEnv,
        href: '/dashboard/settings',
        hint: 'Set NEXT_PUBLIC_WHATSAPP_NUMBER (country code + digits) in env.',
      },
      {
        id: 'env-cloudinary',
        label: 'Configure Cloudinary media storage',
        done: hasCloudinaryEnv,
        href: '/dashboard/settings',
        hint: 'Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
      },
      {
        id: 'env-auth-secret',
        label: 'Use a 32+ character AUTH_SECRET',
        done: hasStrongAuthSecret,
        href: '/dashboard/settings',
        hint: 'Ensure AUTH_SECRET is at least 32 random characters in production.',
      },
    ];
  }
);

