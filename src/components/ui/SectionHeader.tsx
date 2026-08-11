import React from 'react';
import { Badge } from './Badge';
import { cn } from '@/utils/cn';

interface SectionHeaderProps {
  badge?: string;
  title: string;
  gradientText?: string;
  subtitle?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
  children?: React.ReactNode;
}

export function SectionHeader({
  badge,
  title,
  gradientText,
  subtitle,
  align = 'center',
  className,
  children
}: SectionHeaderProps) {
  const alignment = {
    left: 'text-left items-start',
    center: 'text-center items-center',
    right: 'text-right items-end'
  };

  return (
    <div className={cn('flex flex-col gap-4 max-w-3xl mx-auto', alignment[align], className)}>
      {badge && <Badge variant="glow">{badge}</Badge>}
      
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
        {title}{' '}
        {gradientText && (
          <span className="bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-500 bg-clip-text text-transparent">
            {gradientText}
          </span>
        )}
      </h2>

      {subtitle && (
        <p className="text-base md:text-lg text-zinc-600 font-normal leading-relaxed max-w-2xl">
          {subtitle}
        </p>
      )}

      {children}
    </div>
  );
}
