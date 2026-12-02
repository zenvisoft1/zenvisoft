'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, X } from 'lucide-react';
import { logoutAction } from '@/app/actions/auth';
import type { AuthenticatedAdmin } from '@/lib/auth';
import { cn } from '@/lib/utils';
import {
  resolveConsolePageTitle,
  SidebarNav,
  type SidebarBadgeCounts,
} from './SidebarNav';
import { StatusBadge } from './StatusBadge';

function BrandHeader({ onClose }: { onClose?: () => void }) {
  return (
    <div className="h-16 px-6 flex items-center justify-between border-b border-console-border shrink-0">
      <Link
        href="/dashboard"
        onClick={onClose}
        className="flex items-center gap-2.5 select-none rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
      >
        <span className="text-xl font-black tracking-tight text-white">
          Zenvi<span className="text-blue-400">soft</span>
        </span>
        <span className="px-2 py-0.5 rounded-md text-[9px] font-bold tracking-widest uppercase bg-blue-500/15 text-blue-300 border border-blue-500/25">
          CONSOLE V1.0
        </span>
      </Link>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="lg:hidden w-9 h-9 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function DashboardShell({
  admin,
  badges,
  children,
}: {
  admin: AuthenticatedAdmin;
  badges?: SidebarBadgeCounts;
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const pageTitle = resolveConsolePageTitle(pathname);

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Lock body scroll while mobile drawer is open
  useEffect(() => {
    if (!drawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen]);

  // Close drawer on Escape
  useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen]);

  return (
    <div
      data-lenis-prevent
      className="min-h-screen bg-console-bg text-slate-100 flex"
    >
      {/* Desktop Fixed-Width Sidebar */}
      <aside className="hidden lg:flex lg:w-68 shrink-0 flex-col border-r border-console-border bg-console-surface sticky top-0 h-screen">
        <BrandHeader />
        <SidebarNav badges={badges} />
      </aside>

      {/* Mobile Slide-In Sidebar Drawer */}
      <div
        className={cn(
          'lg:hidden fixed inset-0 z-50 transition-visibility duration-300',
          drawerOpen
            ? 'visible pointer-events-auto'
            : 'invisible pointer-events-none'
        )}
        aria-hidden={!drawerOpen}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className={cn(
            'fixed inset-0 bg-black/65 backdrop-blur-xs transition-opacity duration-300',
            drawerOpen ? 'opacity-100' : 'opacity-0'
          )}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Console navigation"
          className={cn(
            'fixed inset-y-0 left-0 z-10 w-full max-w-xs h-dvh bg-console-surface border-r border-console-border flex flex-col shadow-2xl transition-transform duration-300 ease-out',
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <BrandHeader onClose={() => setDrawerOpen(false)} />
          <SidebarNav
            badges={badges}
            onNavigate={() => setDrawerOpen(false)}
          />
        </aside>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-console-border bg-console-bg/85 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open console navigation"
              aria-expanded={drawerOpen}
              className="lg:hidden w-10 h-10 rounded-xl inline-flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="text-base sm:text-lg font-bold text-white truncate">
              {pageTitle}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="flex items-center gap-2.5">
              <span className="hidden sm:inline text-xs font-semibold text-slate-200">
                {admin.name}
              </span>
              <StatusBadge variant={admin.role} />
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="h-9 px-3.5 rounded-xl border border-console-border bg-console-card hover:bg-rose-500/15 hover:border-rose-500/30 hover:text-rose-200 text-xs font-semibold text-slate-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </form>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

