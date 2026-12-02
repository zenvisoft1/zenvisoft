import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import type { OverviewPipelineCounts } from '@/lib/data/overview';
import type { QuotationStatus } from '@/types';

export interface PipelineBarProps {
  pipeline: OverviewPipelineCounts;
}

const PIPELINE_STAGES: ReadonlyArray<{
  key: QuotationStatus;
  label: string;
  barClass: string;
  dotClass: string;
}> = [
  {
    key: 'new',
    label: 'New',
    barClass: 'bg-blue-500',
    dotClass: 'bg-blue-400',
  },
  {
    key: 'contacted',
    label: 'Contacted',
    barClass: 'bg-sky-400',
    dotClass: 'bg-sky-400',
  },
  {
    key: 'in_discussion',
    label: 'In Discussion',
    barClass: 'bg-amber-400',
    dotClass: 'bg-amber-400',
  },
  {
    key: 'won',
    label: 'Won',
    barClass: 'bg-emerald-500',
    dotClass: 'bg-emerald-400',
  },
  {
    key: 'lost',
    label: 'Lost',
    barClass: 'bg-rose-500',
    dotClass: 'bg-rose-400',
  },
];

export function PipelineBar({ pipeline }: PipelineBarProps) {
  const total =
    pipeline.new +
    pipeline.contacted +
    pipeline.in_discussion +
    pipeline.won +
    pipeline.lost;

  return (
    <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 sm:p-6 flex flex-col justify-between gap-5 h-full">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-bold text-white">
            Pipeline
          </h2>
          <span className="text-xs font-semibold text-slate-400 tabular-nums">
            {total} active
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          Status distribution across non-archived quotations
        </p>

        {/* Horizontal Stacked Bar */}
        <div
          role="img"
          aria-label={`Pipeline distribution across ${total} quotations`}
          className="mt-4 h-3 w-full rounded-full bg-slate-800/90 overflow-hidden flex"
        >
          {total > 0 ? (
            PIPELINE_STAGES.map((stage) => {
              const count = pipeline[stage.key];
              if (count <= 0) return null;
              const pct = (count / total) * 100;
              return (
                <div
                  key={stage.key}
                  style={{ width: `${pct}%` }}
                  title={`${stage.label}: ${count}`}
                  className={`${stage.barClass} h-full first:rounded-l-full last:rounded-r-full`}
                />
              );
            })
          ) : (
            <div className="w-full h-full bg-slate-800" />
          )}
        </div>
      </div>

      {/* Stage Links List */}
      <div className="divide-y divide-console-border/60">
        {PIPELINE_STAGES.map((stage) => {
          const count = pipeline[stage.key];
          return (
            <Link
              key={stage.key}
              href={`/dashboard/quotations?status=${stage.key}`}
              className="group py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-white/[0.02] -mx-2 px-2 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-2 h-2 rounded-full ${stage.dotClass} shrink-0`}
                  aria-hidden="true"
                />
                <StatusBadge variant={stage.key} />
              </div>

              <div className="flex items-center gap-2">
                <span className="font-bold text-white tabular-nums">
                  {count}
                </span>
                <ChevronRight
                  className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-400 transition-colors"
                  aria-hidden="true"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

