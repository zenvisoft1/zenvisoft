'use client';

import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { PublicServiceDTO } from '@/lib/data/services';
import { cn } from '@/lib/utils';

export interface WhyChooseAccordionProps {
  items: PublicServiceDTO['whyChoose']['items'];
}

export function WhyChooseAccordion({ items }: WhyChooseAccordionProps) {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const triggerId = `${baseId}-trigger-${idx}`;
        const panelId = `${baseId}-panel-${idx}`;
        const numberLabel = String(idx + 1).padStart(2, '0');

        return (
          <div
            key={`${item.title}-${idx}`}
            className={cn(
              'rounded-2xl border transition-colors duration-200',
              isOpen
                ? 'border-[#01163B]/25 bg-blue-50/40 shadow-2xs'
                : 'border-zinc-200/80 bg-zinc-50/70 hover:bg-zinc-50'
            )}
          >
            <h3>
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
              >
                <span className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={cn(
                      'text-xs font-extrabold font-mono px-2.5 py-1 rounded-lg shrink-0 transition-colors',
                      isOpen
                        ? 'bg-[#01163B] text-white'
                        : 'bg-white text-zinc-500 border border-zinc-200'
                    )}
                  >
                    {numberLabel}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-zinc-900">
                    {item.title}
                  </span>
                </span>

                <ChevronDown
                  className={cn(
                    'w-4 h-4 shrink-0 text-zinc-500 transition-transform duration-300',
                    isOpen && 'rotate-180 text-[#01163B]'
                  )}
                  aria-hidden="true"
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                isOpen
                  ? 'grid-rows-[1fr] opacity-100'
                  : 'grid-rows-[0fr] opacity-0'
              )}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 pl-[3.75rem] text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

