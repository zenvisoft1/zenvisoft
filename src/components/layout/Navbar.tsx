'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, ChevronDown, Menu } from 'lucide-react';
import {
  FALLBACK_NAV_SERVICES,
  MAIN_NAV_ITEMS,
  type MainNavItem,
  type NavServiceItem,
} from '@/data/navigation';
import { isNextOptimizableImage } from '@/lib/service-icons';
import { cn } from '@/lib/utils';
import { getWhatsAppLink } from '@/lib/whatsapp';
import { useSiteSettings } from '@/providers/SettingsProvider';
import { MegaMenu } from './MegaMenu';
import { MobileMenu } from './MobileMenu';
import { isRouteActive, NavLink } from './NavLink';

export interface NavbarProps {
  navItems?: MainNavItem[];
  serviceItems?: NavServiceItem[];
  ctaLabel?: string;
  ctaHref?: string;
  className?: string;
}

const CLOSE_DELAY_MS = 150;

export function Navbar({
  navItems = MAIN_NAV_ITEMS,
  serviceItems = FALLBACK_NAV_SERVICES,
  ctaLabel = 'Book a Free Call',
  ctaHref,
  className,
}: NavbarProps) {
  const settings = useSiteSettings();
  const resolvedCtaHref =
    ctaHref ?? getWhatsAppLink(undefined, settings.whatsappNumber);

  const [isScrolled, setIsScrolled] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pathname = usePathname();
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const servicesTriggerRef = useRef<HTMLButtonElement>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMegaMenu = useCallback(() => {
    clearCloseTimer();
    setMegaMenuOpen(true);
  }, [clearCloseTimer]);

  const scheduleCloseMegaMenu = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, CLOSE_DELAY_MS);
  }, [clearCloseTimer]);

  const closeMegaMenuImmediate = useCallback(() => {
    clearCloseTimer();
    setMegaMenuOpen(false);
  }, [clearCloseTimer]);

  // Sticky height & backdrop transition after scrolling 10px
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    closeMegaMenuImmediate();
    setMobileMenuOpen(false);
  }, [pathname, closeMegaMenuImmediate]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  // Close mega menu on Escape and restore focus to trigger
  useEffect(() => {
    if (!megaMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMegaMenuImmediate();
        servicesTriggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [megaMenuOpen, closeMegaMenuImmediate]);

  const handleMegaBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      closeMegaMenuImmediate();
    }
  };

  const isDefaultBrandName =
    settings.companyName.trim().toLowerCase() === 'zenvisoft';

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 w-full transition-all duration-200',
          isScrolled
            ? 'h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-2xs'
            : 'h-20 bg-white/95 border-b border-transparent',
          className
        )}
      >
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between gap-4">
          {/* Left: Brand Logo */}
          <Link
            href="/"
            aria-label={`${settings.companyName} Home`}
            className="group flex flex-col items-start gap-0 select-none shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
          >
            {settings.logoUrl ? (
              <div className="relative h-9 w-36 flex items-center">
                <Image
                  src={settings.logoUrl}
                  alt={settings.companyName}
                  width={144}
                  height={36}
                  priority
                  sizes="144px"
                  unoptimized={!isNextOptimizableImage(settings.logoUrl)}
                  className="h-9 w-auto max-w-[144px] object-contain object-left"
                />
              </div>
            ) : (
              <>
                <div className="text-2xl font-black tracking-tight text-[#01163B] flex items-center">
                  {isDefaultBrandName ? (
                    <>
                      Zenvi
                      <span className="text-blue-600 group-hover:translate-x-0.5 transition-transform duration-300">
                        soft
                      </span>
                    </>
                  ) : (
                    <span>{settings.companyName}</span>
                  )}
                </div>
                {settings.tagline && (
                  <span className="text-[9px] font-bold tracking-[0.25em] text-zinc-400 uppercase -mt-1">
                    {settings.tagline}
                  </span>
                )}
              </>
            )}
          </Link>

          {/* Center: Main Navigation */}
          <nav
            aria-label="Main"
            className="hidden lg:flex items-center gap-1"
          >
            {navItems.map((item) => {
              if (item.hasMegaMenu) {
                const servicesActive = isRouteActive(pathname, item.href);

                return (
                  <div
                    key={item.label}
                    onMouseEnter={openMegaMenu}
                    onMouseLeave={scheduleCloseMegaMenu}
                    onBlur={handleMegaBlur}
                  >
                    <button
                      ref={servicesTriggerRef}
                      type="button"
                      aria-haspopup="true"
                      aria-expanded={megaMenuOpen}
                      aria-controls="services-mega-menu"
                      onFocus={openMegaMenu}
                      onClick={() => setMegaMenuOpen((prev) => !prev)}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[15px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2',
                        servicesActive || megaMenuOpen
                          ? 'text-[#01163B] bg-[#01163B]/[0.06] font-semibold'
                          : 'text-gray-600 hover:text-[#01163B] hover:bg-gray-100/80'
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={cn(
                          'w-4 h-4 transition-transform duration-200',
                          megaMenuOpen ? 'rotate-180 text-[#01163B]' : 'text-gray-400'
                        )}
                        aria-hidden="true"
                      />
                    </button>

                    <MegaMenu
                      id="services-mega-menu"
                      isOpen={megaMenuOpen}
                      items={serviceItems}
                      onClose={closeMegaMenuImmediate}
                      onMouseEnter={openMegaMenu}
                      onMouseLeave={scheduleCloseMegaMenu}
                    />
                  </div>
                );
              }

              return (
                <NavLink key={item.label} href={item.href}>
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Right: Contact Link + CTA Button */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <NavLink href="/contact">Contact</NavLink>

            <a
              href={resolvedCtaHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Chat with ${settings.companyName} on WhatsApp (opens in a new tab)`}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white text-sm font-semibold shadow-md shadow-[#01163B]/20 hover:shadow-lg hover:shadow-[#01163B]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {/* Mobile Hamburger Trigger (below lg) */}
          <div className="flex lg:hidden items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu-drawer"
              className="w-10 h-10 rounded-full inline-flex items-center justify-center text-gray-700 hover:bg-gray-100 hover:text-[#01163B] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
            >
              <Menu className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-In Panel (rendered outside <header> so backdrop-blur never clips h-dvh) */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navItems={navItems}
        serviceItems={serviceItems}
        ctaLabel={ctaLabel}
        ctaHref={resolvedCtaHref}
      />
    </>
  );
}
