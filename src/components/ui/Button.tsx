import React from 'react';
import Link from 'next/link';
import { cn } from '@/utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'gradient' | 'outline' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  href?: string;
  target?: string;
  rel?: string;
}

export function Button({
  children,
  variant = 'gradient',
  size = 'md',
  fullWidth = false,
  href,
  target,
  rel,
  className,
  onClick,
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center font-medium transition-all duration-300 rounded-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#01163B]/50 disabled:opacity-50 disabled:cursor-not-allowed';

  const sizes = {
    sm: 'text-xs px-4 py-2 gap-1.5',
    md: 'text-sm px-6 py-3 gap-2',
    lg: 'text-base px-8 py-4 gap-2.5 font-semibold',
  };

  const variants = {
    gradient:
      'bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white shadow-lg shadow-[#01163B]/25 hover:shadow-[#01163B]/40 hover:from-[#051e4d] hover:to-[#092b6d] hover:-translate-y-0.5 active:translate-y-0',
    outline:
      'bg-white text-[#01163B] border border-zinc-200 hover:border-[#01163B] hover:bg-[#01163B]/5 hover:-translate-y-0.5',
    secondary: 'bg-[#01163B] text-white hover:bg-[#072559] shadow-md',
    ghost: 'text-zinc-700 hover:text-[#01163B] hover:bg-[#01163B]/5',
  };

  const combinedClassName = cn(
    baseStyles,
    sizes[size],
    variants[variant],
    fullWidth && 'w-full',
    className
  );

  if (href) {
    const isExternal = href.startsWith('http') || target === '_blank';

    if (isExternal) {
      return (
        <a
          href={href}
          target={target}
          rel={rel}
          aria-label={props['aria-label']}
          className={combinedClassName}
          onClick={
            onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>
          }
        >
          {children}
        </a>
      );
    }

    return (
      <Link
        href={href}
        aria-label={props['aria-label']}
        className={combinedClassName}
        onClick={
          onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>
        }
      >
        {children}
      </Link>
    );
  }

  return (
    <button className={combinedClassName} onClick={onClick} {...props}>
      {children}
    </button>
  );
}
