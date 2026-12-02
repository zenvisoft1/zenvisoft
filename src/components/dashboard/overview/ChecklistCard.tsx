import React from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { SetupChecklistItem } from '@/lib/data/overview';
import { cn } from '@/lib/utils';

export interface ChecklistCardProps {
  items: SetupChecklistItem[];
}

export function ChecklistCard({ items }: ChecklistCardProps) {
  const total = items.length;
  const doneCount = items.filter((item) => item.done).length;

  // Hide the entire card once every checklist item is completed
  if (total === 0 || doneCount === total) {
    return null;
  }

  const progressPct = Math.round((doneCount / total) * 100);

  return (
    <section className="rounded-2xl border border-console-border bg-console-card/85 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-white">
            Setup checklist
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Complete the remaining steps to get your Zenvisoft console 100% production-ready.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-bold text-blue-300 tabular-nums">
            {doneCount} / {total} complete
          </span>
          <div
            role="progressbar"
            aria-valuenow={doneCount}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-label="Setup completion progress"
            className="w-28 h-2 rounded-full bg-slate-800 overflow-hidden"
          >
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full bg-gradient-to-r from-[#1d4ed8] to-emerald-400 transition-all"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'rounded-xl border p-3.5 flex flex-col justify-between gap-2.5',
              item.done
                ? 'border-emerald-500/20 bg-emerald-500/[0.04]'
                : 'border-amber-500/25 bg-amber-500/[0.05]'
            )}
          >
            <div className="flex items-start gap-2.5">
              {item.done ? (
                <CheckCircle2
                  className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p
                  className={cn(
                    'text-xs font-bold leading-snug',
                    item.done ? 'text-slate-300' : 'text-white'
                  )}
                >
                  {item.label}
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                  {item.hint}
                </p>
              </div>
            </div>

            {!item.done && (
              <div className="pl-6">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-400 hover:text-blue-300 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <span>Configure</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

