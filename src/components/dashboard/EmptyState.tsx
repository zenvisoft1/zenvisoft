import React from 'react';
import { Sparkles, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description = 'Coming soon',
  icon: Icon = Sparkles,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-console-border bg-console-card/80 p-10 sm:p-14 flex flex-col items-center justify-center text-center gap-3',
        className
      )}
    >
      <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-1">
        <Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <h2 className="text-base sm:text-lg font-bold text-white">{title}</h2>
      {description && (
        <p className="text-xs sm:text-sm text-slate-400 max-w-md leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

