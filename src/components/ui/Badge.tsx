import React from 'react';
import { cn } from '@/utils/cn';

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'glow';
}

export function Badge({ children, variant = 'primary', className, ...props }: BadgeProps) {
  const baseStyles = 'inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase transition-all duration-300';
  
  const variants = {
    primary: 'bg-purple-100 text-purple-700 border border-purple-200',
    secondary: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    outline: 'bg-white text-zinc-700 border border-zinc-200',
    glow: 'bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-purple-500/10 text-purple-700 border border-purple-400/30 shadow-xs shadow-purple-500/10'
  };

  return (
    <div className={cn(baseStyles, variants[variant], className)} {...props}>
      <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-pulse" />
      {children}
    </div>
  );
}
