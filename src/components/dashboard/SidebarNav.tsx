'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ExternalLink,
  FileSpreadsheet,
  FolderKanban,
  Layers,
  LayoutDashboard,
  Mail,
  MessageSquareQuote,
  Settings,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ConsoleNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
}

export const CONSOLE_NAV_ITEMS: ConsoleNavItem[] = [
  {
    label: 'Overview',
    href: '/dashboard',
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: 'Quotations',
    href: '/dashboard/quotations',
    icon: FileSpreadsheet,
  },
  {
    label: 'Messages',
    href: '/dashboard/messages',
    icon: Mail,
  },
  {
    label: 'Projects & Work',
    href: '/dashboard/projects',
    icon: FolderKanban,
  },
  {
    label: 'Services',
    href: '/dashboard/services',
    icon: Layers,
  },
  {
    label: 'Client Reviews',
    href: '/dashboard/reviews',
    icon: MessageSquareQuote,
  },
  {
    label: 'Team Members',
    href: '/dashboard/team',
    icon: Users,
  },
  {
    label: 'Site Settings',
    href: '/dashboard/settings',
    icon: Settings,
  },
];

export const CONSOLE_QUICK_LINKS = [
  { label: 'Public Site', href: '/' },
  { label: 'Contact', href: '/contact' },
  { label: 'Services', href: '/services' },
  { label: 'Work', href: '/work' },
  { label: 'About', href: '/about' },
];

export function resolveConsolePageTitle(pathname: string): string {
  for (const item of CONSOLE_NAV_ITEMS) {
    if (item.exact ? pathname === item.href : pathname.startsWith(item.href)) {
      return item.label;
    }
  }
  return 'Console';
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex-1 flex flex-col justify-between overflow-y-auto px-4 py-5 gap-6">
      {/* Grouped Menu: Console Management */}
      <div>
        <p className="px-3 mb-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Console Management
        </p>
        <nav aria-label="Console Management" className="flex flex-col gap-1">
          {CONSOLE_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
                  active
                    ? 'bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-white font-semibold shadow-lg shadow-blue-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                )}
              >
                <Icon
                  className={cn(
                    'w-4 h-4 shrink-0 transition-colors',
                    active
                      ? 'text-white'
                      : 'text-slate-500 group-hover:text-blue-400'
                  )}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Quick Links */}
      <div className="pt-4 border-t border-console-border">
        <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          Quick Links
        </p>
        <div className="grid grid-cols-2 gap-1">
          {CONSOLE_QUICK_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-between gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.04] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <span className="truncate">{link.label}</span>
              <ExternalLink
                className="w-3 h-3 shrink-0 text-slate-500"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

