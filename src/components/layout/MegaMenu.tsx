'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import {
  FALLBACK_NAV_SERVICES,
  MEGA_PROMO_CARD,
  type NavServiceItem,
} from '@/data/navigation';
import { resolveServiceIcon } from '@/lib/service-icons';
import { cn } from '@/lib/utils';

export interface MegaMenuProps {
  id: string;
  isOpen: boolean;
  items?: NavServiceItem[];
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export function MegaMenu({
  id,
  isOpen,
  items = FALLBACK_NAV_SERVICES,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: MegaMenuProps) {
  const displayItems =
    items && items.length > 0 ? items.slice(0, 6) : FALLBACK_NAV_SERVICES;

  return (
    <div
      id={id}
      role="region"
      aria-label="Services submenu"
      aria-hidden={!isOpen}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn(
        'hidden lg:block absolute left-1/2 -translate-x-1/2 top-full pt-2.5 w-[calc(100vw-3rem)] max-w-4xl z-50 transition-all duration-200 origin-top',
        isOpen
          ? 'opacity-100 translate-y-0 visible pointer-events-auto'
          : 'opacity-0 -translate-y-1.5 invisible pointer-events-none'
      )}
    >
      <div className="rounded-2xl border border-gray-200 bg-white shadow-xl p-5 grid grid-cols-12 gap-5">
        {/* Left: 3-Column Services Grid + View All Link */}
        <div className="col-span-9 flex flex-col justify-between gap-3">
          <div className="grid grid-cols-3 gap-2">
            {displayItems.map((item) => {
              const Icon = resolveServiceIcon(item.iconName);
              return (
                <Link
                  key={`${item.href}-${item.title}`}
                  href={item.href}
                  tabIndex={isOpen ? 0 : -1}
                  onClick={onClose}
                  className="group flex flex-col gap-2.5 p-3 rounded-xl hover:bg-gray-50 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-1"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100/80 flex items-center justify-center group-hover:bg-[#01163B] group-hover:text-white group-hover:border-[#01163B] transition-colors duration-200 shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-semibold text-gray-900 group-hover:text-[#01163B] transition-colors">
                      {item.title}
                    </span>
                    <span className="text-xs text-gray-500 leading-snug line-clamp-2">
                      {item.description}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="pt-2.5 px-3 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs text-gray-400">
              End-to-end software architecture, design &amp; engineering
            </span>
            <Link
              href="/services"
              tabIndex={isOpen ? 0 : -1}
              onClick={onClose}
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#01163B] hover:text-blue-600 transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
            >
              <span>View all services</span>
              <ArrowRight
                className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Right: Highlighted Expert Consultation Card */}
        <div className="col-span-3 rounded-xl bg-gradient-to-b from-blue-50/80 via-slate-50 to-blue-50/50 border border-blue-100 p-4 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#01163B] text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-bold text-[#01163B] leading-snug mt-1">
              {MEGA_PROMO_CARD.heading}
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              {MEGA_PROMO_CARD.subtext}
            </p>
          </div>

          <Link
            href={MEGA_PROMO_CARD.ctaHref}
            tabIndex={isOpen ? 0 : -1}
            onClick={onClose}
            className="group inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-[#01163B] transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2 w-fit"
          >
            <span>{MEGA_PROMO_CARD.ctaLabel}</span>
            <ArrowRight
              className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}
