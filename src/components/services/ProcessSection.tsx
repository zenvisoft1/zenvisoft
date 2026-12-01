'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import type { PublicServiceDTO } from '@/lib/data/services';
import { Reveal } from './Reveal';

export interface ProcessSectionProps {
  process: PublicServiceDTO['process'];
}

export function ProcessSection({ process }: ProcessSectionProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const steps = process?.steps ?? [];

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    const overflowing = maxScrollLeft > 6;
    setHasOverflow(overflowing);
    setCanScrollPrev(overflowing && el.scrollLeft > 4);
    setCanScrollNext(overflowing && el.scrollLeft < maxScrollLeft - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || steps.length === 0) return;

    updateScrollState();

    const handleScroll = () => updateScrollState();
    el.addEventListener('scroll', handleScroll, { passive: true });

    const observer = new ResizeObserver(() => updateScrollState());
    observer.observe(el);

    return () => {
      el.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, [steps.length, updateScrollState]);

  const scrollByOneCard = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.querySelector<HTMLElement>('[data-process-card]');
    const stepDistance = firstCard ? firstCard.offsetWidth + 24 : 320;
    el.scrollBy({ left: direction * stepDistance, behavior: 'smooth' });
  };

  if (steps.length === 0) {
    return null;
  }

  const heading = process.heading || 'Our engineering process';

  return (
    <section className="py-16 sm:py-20 bg-[#f8fafc] border-y border-zinc-200/60">
      <Container>
        <Reveal className="max-w-2xl mb-12">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-blue-600 mb-2.5">
            How We Deliver
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 tracking-tight">
            {heading}
          </h2>
          {process.description && (
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed mt-3">
              {process.description}
            </p>
          )}
        </Reveal>

        <Reveal>
          <div
            ref={trackRef}
            tabIndex={hasOverflow ? 0 : -1}
            role="region"
            aria-label={`${heading} steps`}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft') {
                event.preventDefault();
                scrollByOneCard(-1);
              } else if (event.key === 'ArrowRight') {
                event.preventDefault();
                scrollByOneCard(1);
              }
            }}
            className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] rounded-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {steps.map((step, idx) => {
              const isLast = idx === steps.length - 1;
              return (
                <div
                  key={`${step.title}-${idx}`}
                  data-process-card
                  className="snap-start shrink-0 w-[272px] sm:w-[300px] flex flex-col gap-4"
                >
                  {/* Step Pill + Connecting Line */}
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center justify-center px-3.5 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-[#01163B] to-blue-600 text-white shadow-sm shrink-0">
                      Step {idx + 1}
                    </span>
                    {!isLast && (
                      <div
                        className="h-px flex-1 bg-gradient-to-r from-blue-600/35 to-zinc-300"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  {/* Card Surface */}
                  <div className="flex-1 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-2xs flex flex-col gap-2.5">
                    <h3 className="text-base font-bold text-zinc-900 leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Previous / Next Controls — Hidden automatically when all cards fit */}
          {hasOverflow && (
            <div className="flex items-center gap-2.5 mt-6">
              <button
                type="button"
                disabled={!canScrollPrev}
                onClick={() => scrollByOneCard(-1)}
                aria-label="Previous process step"
                className="w-10 h-10 rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-[#01163B] hover:text-white hover:border-[#01163B] disabled:opacity-40 disabled:pointer-events-none inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!canScrollNext}
                onClick={() => scrollByOneCard(1)}
                aria-label="Next process step"
                className="w-10 h-10 rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-[#01163B] hover:text-white hover:border-[#01163B] disabled:opacity-40 disabled:pointer-events-none inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </Reveal>
      </Container>
    </section>
  );
}

