import React from 'react';
import { cn } from '@/lib/utils';
import { EmptyState } from './EmptyState';

export interface DataTableColumn {
  key: string;
  header: string;
  className?: string;
}

export interface DataTableShellProps {
  columns: DataTableColumn[];
  children?: React.ReactNode;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  toolbar?: React.ReactNode;
  className?: string;
}

export function DataTableShell({
  columns,
  children,
  isEmpty = false,
  emptyTitle = 'No records found',
  emptyDescription = 'Items you create will appear here.',
  toolbar,
  className,
}: DataTableShellProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-console-border bg-console-card/80 overflow-hidden',
        className
      )}
    >
      {toolbar && (
        <div className="px-5 py-4 border-b border-console-border flex flex-wrap items-center justify-between gap-3">
          {toolbar}
        </div>
      )}

      {isEmpty ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          className="border-0 rounded-none bg-transparent"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-console-border bg-console-surface/60">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={cn(
                      'px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap',
                      col.className
                    )}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-console-border/70 text-sm text-slate-200">
              {children}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

