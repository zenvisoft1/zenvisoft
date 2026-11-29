'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  ExternalLink,
  FolderKanban,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquareQuote,
  Users,
} from 'lucide-react';
import { logoutAdminAction } from '@/app/actions/auth';
import { cn } from '@/lib/utils';

const ADMIN_NAV = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard, exact: true },
  { label: 'Messages', href: '/admin/messages', icon: Mail },
  { label: 'Services', href: '/admin/services', icon: Layers },
  { label: 'Case Studies', href: '/admin/projects', icon: FolderKanban },
  { label: 'Team Members', href: '/admin/team-members', icon: Users },
  { label: 'Careers', href: '/admin/careers', icon: Briefcase },
  { label: 'Testimonials', href: '/admin/settings', icon: MessageSquareQuote },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-[#01163B] text-white flex flex-col justify-between lg:min-h-screen p-5">
      <div className="flex flex-col gap-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <Link href="/admin" className="flex flex-col select-none">
            <span className="text-xl font-black tracking-tight text-white">
              Zenvi<span className="text-blue-400">soft</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-blue-200/70">
              Admin Panel
            </span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs text-blue-200 hover:text-white transition-colors"
            title="View public site"
          >
            <span>Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Navigation */}
        <nav aria-label="Admin navigation" className="flex flex-wrap lg:flex-col gap-1.5">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'inline-flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  active
                    ? 'bg-white text-[#01163B] font-semibold shadow-xs'
                    : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sign Out */}
      <form action={logoutAdminAction} className="pt-6 mt-6 border-t border-white/10">
        <button
          type="submit"
          className="w-full inline-flex items-center justify-center lg:justify-start gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-200 hover:bg-red-500/20 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </form>
    </aside>
  );
}

