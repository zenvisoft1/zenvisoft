import type { ReviewSource } from '@/types';

export interface ReviewSourceOption {
  value: ReviewSource;
  label: string;
  verifiedLabel: string;
  badgeClass: string;
}

export const REVIEW_SOURCE_OPTIONS: readonly ReviewSourceOption[] = [
  {
    value: 'direct',
    label: 'Direct Client',
    verifiedLabel: 'Verified Client',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  },
  {
    value: 'upwork',
    label: 'Upwork',
    verifiedLabel: 'Verified on Upwork',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  {
    value: 'fiverr',
    label: 'Fiverr',
    verifiedLabel: 'Verified on Fiverr',
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
  },
  {
    value: 'clutch',
    label: 'Clutch',
    verifiedLabel: 'Verified on Clutch',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  {
    value: 'linkedin',
    label: 'LinkedIn',
    verifiedLabel: 'Verified on LinkedIn',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  {
    value: 'other',
    label: 'Other Platform',
    verifiedLabel: 'Verified Source',
    badgeClass: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  },
] as const;

const SOURCE_MAP: Record<ReviewSource, ReviewSourceOption> = {
  direct: REVIEW_SOURCE_OPTIONS[0]!,
  upwork: REVIEW_SOURCE_OPTIONS[1]!,
  fiverr: REVIEW_SOURCE_OPTIONS[2]!,
  clutch: REVIEW_SOURCE_OPTIONS[3]!,
  linkedin: REVIEW_SOURCE_OPTIONS[4]!,
  other: REVIEW_SOURCE_OPTIONS[5]!,
};

export function getReviewSourceConfig(
  source?: ReviewSource | null
): ReviewSourceOption {
  if (source && source in SOURCE_MAP) {
    return SOURCE_MAP[source];
  }
  return SOURCE_MAP.direct;
}

