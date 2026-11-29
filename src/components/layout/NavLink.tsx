'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export interface NavLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  const baseHref = href.split('#')[0] || href;
  return pathname === baseHref || pathname.startsWith(`${baseHref}/`);
}

export function NavLink({ href, children, className, onClick }: NavLinkProps) {
  const pathname = usePathname();
  const active = isRouteActive(pathname, href);

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative inline-flex items-center px-3.5 py-2 rounded-full text-[15px] font-medium transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2',
        active
          ? 'text-[#01163B] bg-[#01163B]/[0.06] font-semibold'
          : 'text-gray-600 hover:text-[#01163B] hover:bg-gray-100/80',
        className
      )}
    >
      {children}
    </Link>
  );
}

