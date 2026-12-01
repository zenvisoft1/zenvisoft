import React from 'react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PageHeaderAction {
  label: string;
  href?: string;
  onClick?: () => void;
  icon?: LucideIcon;
}

export interface PageHeaderProps {
  title: string;
  description?: string;
  action?: PageHeaderAction | React.ReactNode;
  className?: string;
}

function isActionObject(
  action: PageHeaderProps['action']
): action is PageHeaderAction {
  return (
    typeof action === 'object' &&
    action !== null &&
    !React.isValidElement(action) &&
    'label' in action
  );
}

export function PageHeader({
  title,
  description,
  action,
  className,
}: PageHeaderProps) {
  const buttonClassName =
    'inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-gradient-to-r from-console-accent-from to-console-accent-to text-white text-xs sm:text-sm font-semibold shadow-lg shadow-blue-600/25 hover:from-blue-600 hover:to-blue-500 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400';

  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-center justify-between gap-4',
        className
      )}
    >
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="shrink-0">
          {isActionObject(action) ? (
            action.href ? (
              <Link href={action.href} className={buttonClassName}>
                {action.icon && (
                  <action.icon className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{action.label}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={action.onClick}
                className={buttonClassName}
              >
                {action.icon && (
                  <action.icon className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{action.label}</span>
              </button>
            )
          ) : (
            action
          )}
        </div>
      )}
    </div>
  );
}

