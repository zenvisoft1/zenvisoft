export const DEFAULT_TIME_ZONE = 'Asia/Dhaka';

export function formatRelativeTime(
  input: string | Date | null | undefined
): string {
  if (!input) return '';
  const date = input instanceof Date ? input : new Date(input);
  const ts = date.getTime();
  if (Number.isNaN(ts)) return '';

  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;

  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;

  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;

  return `${Math.floor(diffMonths / 12)}y ago`;
}

export function formatDate(
  input: string | Date | null | undefined,
  options?: {
    timeZone?: string;
    includeWeekday?: boolean;
    shortMonth?: boolean;
  }
): string {
  if (!input) return '';
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '';

  const timeZone = options?.timeZone || DEFAULT_TIME_ZONE;

  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    ...(options?.includeWeekday ? { weekday: 'long' } : {}),
    month: options?.shortMonth ? 'short' : 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatShortDayLabel(
  yyyyMmDd: string,
  timeZone = DEFAULT_TIME_ZONE
): string {
  const date = new Date(`${yyyyMmDd}T12:00:00+06:00`);
  if (Number.isNaN(date.getTime())) return yyyyMmDd;
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatDayKeyInTimeZone(
  date: Date,
  timeZone = DEFAULT_TIME_ZONE
): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

export interface PercentChangeResult {
  percent: number | null;
  direction: 'up' | 'down' | 'flat' | 'new';
  label: string;
}

/**
 * Computes percentage change between current and previous counts,
 * safely guarding against division by zero and null/NaN inputs.
 */
export function formatPercentChange(
  current: number | null | undefined,
  previous: number | null | undefined
): PercentChangeResult {
  const cur =
    typeof current === 'number' && Number.isFinite(current)
      ? Math.max(0, current)
      : 0;
  const prev =
    typeof previous === 'number' && Number.isFinite(previous)
      ? Math.max(0, previous)
      : 0;

  if (prev === 0) {
    if (cur === 0) {
      return {
        percent: 0,
        direction: 'flat',
        label: '0% vs last month',
      };
    }
    return {
      percent: null,
      direction: 'new',
      label: `+${cur} new vs 0 last month`,
    };
  }

  const rawPct = Math.round(((cur - prev) / prev) * 100);

  if (rawPct > 0) {
    return {
      percent: rawPct,
      direction: 'up',
      label: `+${rawPct}% vs last month`,
    };
  }

  if (rawPct < 0) {
    return {
      percent: rawPct,
      direction: 'down',
      label: `${rawPct}% vs last month`,
    };
  }

  return {
    percent: 0,
    direction: 'flat',
    label: '0% vs last month',
  };
}

