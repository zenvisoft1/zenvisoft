'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface NavItem {
  label: string;
  href: string;
}

export interface NavbarProps {
  navItems?: NavItem[];
  ctaLabel?: string;
  ctaHref?: string;
  className?: string;
}

export const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Case Studies', href: '/projects' },
  { label: 'Industries', href: '/industries' },
  { label: 'About', href: '/about' },
  { label: 'Careers', href: '/careers' },
];

export function Navbar({
  navItems = DEFAULT_NAV_ITEMS,
  ctaLabel = 'Book a free call',
  ctaHref = '/contact',
  className,
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const isLinkActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        isScrolled
          ? 'bg-white/85 backdrop-blur-md shadow-sm border-b border-zinc-200/70'
          : 'bg-white/95 border-b border-transparent',
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 lg:h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          href="/"
          aria-label="Zenvisoft Home"
          className="group flex flex-col items-start gap-0 select-none shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
        >
          <div className="text-2xl font-black tracking-tight text-[#01163B] flex items-center">
            Zenvi
            <span className="text-blue-600 group-hover:translate-x-0.5 transition-transform duration-300">
              soft
            </span>
          </div>
          <span className="text-[9px] font-bold tracking-[0.25em] text-zinc-400 uppercase -mt-1">
            SOFTWARE COMPANY
          </span>
        </Link>

        {/* Desktop Pill-Shaped Center Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1 bg-white/90 border border-zinc-200/80 p-1.5 rounded-full backdrop-blur-md shadow-2xs"
        >
          {navItems.map((item) => {
            const active = isLinkActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'text-[15px] font-medium px-4 py-2 rounded-full transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-1',
                  active
                    ? 'bg-gray-100 text-[#01163B] font-semibold'
                    : 'text-zinc-600 hover:bg-gray-100 hover:text-[#01163B]'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right CTA Button */}
        <div className="hidden lg:flex items-center shrink-0">
          <Link
            href={ctaHref}
            className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white text-[15px] font-medium shadow-md shadow-[#01163B]/20 hover:shadow-lg hover:shadow-[#01163B]/30 hover:translate-y-[-2px] active:translate-y-0 transition-all duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex lg:hidden items-center">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-zinc-700 hover:bg-gray-100 hover:text-[#01163B] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Menu className="w-6 h-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Full-Width Slide-Down Panel */}
      <div
        id="mobile-nav-panel"
        aria-hidden={!mobileMenuOpen}
        className={cn(
          'lg:hidden overflow-hidden transition-all duration-300 ease-in-out bg-white/95 backdrop-blur-md border-b border-zinc-200/80 shadow-md',
          mobileMenuOpen ? 'max-h-[480px] opacity-100' : 'max-h-0 opacity-0 border-b-0 shadow-none pointer-events-none'
        )}
      >
        <nav
          aria-label="Mobile navigation"
          className="max-w-7xl mx-auto px-6 py-5 flex flex-col gap-1.5"
        >
          {navItems.map((item) => {
            const active = isLinkActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                tabIndex={mobileMenuOpen ? 0 : -1}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  'text-[15px] font-medium px-4 py-2.5 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-1',
                  active
                    ? 'bg-gray-100 text-[#01163B] font-semibold'
                    : 'text-zinc-600 hover:bg-gray-100 hover:text-[#01163B]'
                )}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="pt-4 mt-2 border-t border-zinc-100">
            <Link
              href={ctaHref}
              tabIndex={mobileMenuOpen ? 0 : -1}
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white text-[15px] font-medium shadow-md shadow-[#01163B]/20 hover:shadow-lg hover:shadow-[#01163B]/30 hover:translate-y-[-2px] active:translate-y-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
