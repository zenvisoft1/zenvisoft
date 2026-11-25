import React from 'react';
import { cn } from '@/utils/cn';

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'glow';
}

export function Badge({ children, variant = 'primary', className, ...props }: BadgeProps) {
  const baseStyles = 'inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase transition-all duration-300';
  
  const variants = {
    primary: 'bg-[#01163B]/10 text-[#01163B] border border-[#01163B]/20',
    secondary: 'bg-blue-50 text-[#01163B] border border-blue-200',
    outline: 'bg-white text-zinc-700 border border-zinc-200',
    glow: 'bg-gradient-to-r from-[#01163B]/10 via-blue-500/10 to-[#01163B]/10 text-[#01163B] border border-[#01163B]/25 shadow-xs shadow-[#01163B]/10'
  };

  return (
    <div className={cn(baseStyles, variants[variant], className)} {...props}>
      <span className="w-1.5 h-1.5 rounded-full bg-[#01163B] animate-pulse" />
      {children}
    </div>
  );
}
