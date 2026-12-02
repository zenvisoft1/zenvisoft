'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import {
  FALLBACK_NAV_SERVICES,
  MAIN_NAV_ITEMS,
  type MainNavItem,
  type NavServiceItem,
} from '@/data/navigation';
import {
  isNextOptimizableImage,
  resolveServiceIcon,
} from '@/lib/service-icons';
import { cn } from '@/lib/utils';
import { getWhatsAppLink } from '@/lib/whatsapp';
import { useSiteSettings } from '@/providers/SettingsProvider';
import { isRouteActive } from './NavLink';

export interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navItems?: MainNavItem[];
  serviceItems?: NavServiceItem[];
  ctaLabel?: string;
  ctaHref?: string;
}

export function MobileMenu({
  isOpen,
  onClose,
  navItems = MAIN_NAV_ITEMS,
  serviceItems = FALLBACK_NAV_SERVICES,
  ctaLabel = 'Book a Free Call',
  ctaHref,
}: MobileMenuProps) {
  const settings = useSiteSettings();
  const resolvedCtaHref =
    ctaHref ?? getWhatsAppLink(undefined, settings.whatsappNumber);

  const [servicesExpanded, setServicesExpanded] = useState(false);
  const pathname = usePathname();
  const isContactActive = pathname === '/contact';

  // Lock body scroll while mobile drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const isDefaultBrandName =
    settings.companyName.trim().toLowerCase() === 'zenvisoft';

  return (
    <div
      className={cn(
        'lg:hidden fixed inset-0 z-50 transition-visibility duration-300',
        isOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
      )}
      aria-hidden={!isOpen}
    >
      {/* Backdrop Overlay */}
      <div
        onClick={onClose}
        className={cn(
          'fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* Full-Height Right Slide-In Panel */}
      <div
        id="mobile-menu-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        data-lenis-prevent
        className={cn(
          'fixed inset-y-0 right-0 z-10 w-full max-w-sm h-dvh bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        {/* Top Bar */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-gray-200 shrink-0">
          <Link
            href="/"
            onClick={onClose}
            tabIndex={isOpen ? 0 : -1}
            aria-label={`${settings.companyName} Home`}
            className="flex flex-col items-start gap-0 select-none rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
          >
            {settings.logoUrl ? (
              <div className="relative h-8 w-32 flex items-center">
                <Image
                  src={settings.logoUrl}
                  alt={settings.companyName}
                  width={128}
                  height={32}
                  sizes="128px"
                  unoptimized={!isNextOptimizableImage(settings.logoUrl)}
                  className="h-8 w-auto max-w-[128px] object-contain object-left"
                />
              </div>
            ) : (
              <>
                <div className="text-xl font-black tracking-tight text-[#01163B] flex items-center">
                  {isDefaultBrandName ? (
                    <>
                      Zenvi<span className="text-blue-600">soft</span>
                    </>
                  ) : (
                    <span>{settings.companyName}</span>
                  )}
                </div>
                {settings.tagline && (
                  <span className="text-[8px] font-bold tracking-[0.25em] text-zinc-400 uppercase -mt-1">
                    {settings.tagline}
                  </span>
                )}
              </>
            )}
          </Link>

          <button
            type="button"
            onClick={onClose}
            tabIndex={isOpen ? 0 : -1}
            aria-label="Close navigation menu"
            className="w-10 h-10 rounded-full inline-flex items-center justify-center text-gray-600 hover:bg-gray-100 hover:text-[#01163B] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Navigation Links */}
        <nav
          aria-label="Mobile"
          className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-1.5"
        >
          {navItems.map((item) => {
            const active = isRouteActive(pathname, item.href);

            if (item.hasMegaMenu) {
              return (
                <div key={item.label} className="flex flex-col">
                  <button
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    aria-expanded={servicesExpanded}
                    aria-controls="mobile-services-accordion"
                    onClick={() => setServicesExpanded((prev) => !prev)}
                    className={cn(
                      'w-full flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]',
                      active
                        ? 'text-[#01163B] bg-[#01163B]/[0.06] font-semibold'
                        : 'text-gray-700 hover:bg-gray-100 hover:text-[#01163B]'
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-gray-500 transition-transform duration-200',
                        servicesExpanded && 'rotate-180 text-[#01163B]'
                      )}
                      aria-hidden="true"
                    />
                  </button>

                  {/* Accordion Content */}
                  <div
                    id="mobile-services-accordion"
                    className={cn(
                      'grid transition-all duration-200 ease-in-out',
                      servicesExpanded
                        ? 'grid-rows-[1fr] opacity-100 mt-1'
                        : 'grid-rows-[0fr] opacity-0'
                    )}
                  >
                    <div className="overflow-hidden flex flex-col gap-1 pl-3 border-l-2 border-blue-100 ml-4">
                      {(serviceItems.length > 0
                        ? serviceItems
                        : FALLBACK_NAV_SERVICES
                      ).map((service) => {
                        const Icon = resolveServiceIcon(service.iconName);
                        return (
                          <Link
                            key={`${service.href}-${service.title}`}
                            href={service.href}
                            tabIndex={isOpen && servicesExpanded ? 0 : -1}
                            onClick={onClose}
                            className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
                          >
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                              <Icon className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-gray-900">
                                {service.title}
                              </span>
                              <span className="text-xs text-gray-500 leading-snug line-clamp-2">
                                {service.description}
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                      <Link
                        href="/services"
                        tabIndex={isOpen && servicesExpanded ? 0 : -1}
                        onClick={onClose}
                        className="px-2.5 py-2 text-xs font-semibold text-blue-600 hover:text-[#01163B]"
                      >
                        View all services &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                tabIndex={isOpen ? 0 : -1}
                aria-current={active ? 'page' : undefined}
                onClick={onClose}
                className={cn(
                  'px-4 py-3 rounded-xl text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]',
                  active
                    ? 'text-[#01163B] bg-[#01163B]/[0.06] font-semibold'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-[#01163B]'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Sticky Bottom Actions: Secondary Contact + Primary WhatsApp CTA */}
        <div className="p-5 border-t border-gray-200 bg-white shrink-0 flex flex-col gap-2.5">
          <Link
            href="/contact"
            tabIndex={isOpen ? 0 : -1}
            aria-current={isContactActive ? 'page' : undefined}
            onClick={onClose}
            className={cn(
              'w-full h-11 px-5 rounded-full border text-[15px] font-medium inline-flex items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2',
              isContactActive
                ? 'border-[#01163B] bg-[#01163B]/[0.06] text-[#01163B] font-semibold'
                : 'border-gray-200 bg-white text-[#01163B] hover:border-[#01163B] hover:bg-[#01163B]/5'
            )}
          >
            Contact
          </Link>

          <a
            href={resolvedCtaHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chat with ${settings.companyName} on WhatsApp (opens in a new tab)`}
            tabIndex={isOpen ? 0 : -1}
            onClick={onClose}
            className="w-full h-12 px-6 rounded-full bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white text-[15px] font-medium inline-flex items-center justify-center gap-2 shadow-md shadow-[#01163B]/20 hover:shadow-lg hover:shadow-[#01163B]/30 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
          >
            <span>{ctaLabel}</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
