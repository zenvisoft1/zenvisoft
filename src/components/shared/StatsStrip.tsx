import React from 'react';
import { getPublicSettings } from '@/lib/data/settings';
import { cn } from '@/lib/utils';

export interface StatsStripProps {
  className?: string;
}

interface StatItem {
  key: string;
  label: string;
  value: number;
  suffix: string;
}

/**
 * Server Component rendering verified company statistics from Site Settings.
 * Renders ONLY when `stats.showStats === true` AND at least one stat is > 0.
 * Zero or empty values are automatically omitted.
 */
export async function StatsStrip({ className }: StatsStripProps) {
  const { stats } = await getPublicSettings();

  if (!stats.showStats) {
    return null;
  }

  const candidates: Array<{
    key: string;
    label: string;
    raw: number | null;
    suffix: string;
  }> = [
    {
      key: 'clients',
      label: 'Clients served',
      raw: stats.clientsSatisfied,
      suffix: '+',
    },
    {
      key: 'projects',
      label: 'Case studies delivered',
      raw: stats.projectsDelivered,
      suffix: '+',
    },
    {
      key: 'years',
      label: 'Years of experience',
      raw: stats.yearsOfExperience,
      suffix: '+',
    },
    {
      key: 'countries',
      label: 'Countries served',
      raw: stats.countriesServed,
      suffix: '',
    },
  ];

  const items: StatItem[] = candidates
    .filter(
      (item): item is { key: string; label: string; raw: number; suffix: string } =>
        typeof item.raw === 'number' && Number.isFinite(item.raw) && item.raw > 0
    )
    .map((item) => ({
      key: item.key,
      label: item.label,
      value: item.raw,
      suffix: item.suffix,
    }));

  if (items.length === 0) {
    return null;
  }

  const gridColsClass =
    items.length === 1
      ? 'grid-cols-1 max-w-xs mx-auto'
      : items.length === 2
        ? 'grid-cols-2 max-w-2xl mx-auto'
        : items.length === 3
          ? 'grid-cols-1 sm:grid-cols-3 max-w-4xl mx-auto'
          : 'grid-cols-2 lg:grid-cols-4';

  return (
    <section
      aria-label="Company highlights"
      className={cn('w-full py-10 px-6', className)}
    >
      <div className="max-w-7xl mx-auto">
        <div
          className={cn(
            'rounded-2xl border border-slate-200/80 bg-white shadow-xs p-6 sm:p-8 grid gap-6 sm:gap-8',
            gridColsClass
          )}
        >
          {items.map((item) => (
            <div
              key={item.key}
              className="flex flex-col items-center sm:items-start text-center sm:text-left gap-1"
            >
              <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#01163B]">
                {item.value.toLocaleString('en-US')}
                {item.suffix}
              </span>
              <span className="text-xs sm:text-sm font-medium text-zinc-500">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

