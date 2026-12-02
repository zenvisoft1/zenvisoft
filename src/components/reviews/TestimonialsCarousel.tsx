'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Reveal } from '@/components/services/Reveal';
import type { PublicReviewDTO } from '@/lib/data/reviews';
import { ReviewCard } from './ReviewCard';

export interface TestimonialsCarouselProps {
  reviews: PublicReviewDTO[];
}

export function TestimonialsCarousel({ reviews }: TestimonialsCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const overflowing = maxScroll > 6;
    setHasOverflow(overflowing);
    setCanPrev(overflowing && el.scrollLeft > 4);
    setCanNext(overflowing && el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || reviews.length === 0) return;

    syncScrollState();

    const handleScroll = () => syncScrollState();
    el.addEventListener('scroll', handleScroll, { passive: true });

    const observer = new ResizeObserver(() => syncScrollState());
    observer.observe(el);

    return () => {
      el.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, [reviews.length, syncScrollState]);

  function scrollByOne(direction: -1 | 1) {
    const el = trackRef.current;
    if (!el) return;
    const firstSlide = el.querySelector<HTMLElement>('[data-review-slide]');
    const distance = firstSlide ? firstSlide.offsetWidth + 24 : 360;
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  }

  return (
    <div>
      <div
        ref={trackRef}
        tabIndex={hasOverflow ? 0 : -1}
        role="region"
        aria-label="Client testimonials carousel"
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            scrollByOne(-1);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            scrollByOne(1);
          }
        }}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {reviews.map((review, idx) => (
          <div
            key={review.id}
            data-review-slide
            className="snap-start shrink-0 w-[88%] sm:w-[380px] lg:w-[390px]"
          >
            <Reveal delay={Math.min(idx * 0.05, 0.2)} className="h-full">
              <ReviewCard review={review} />
            </Reveal>
          </div>
        ))}
      </div>

      {hasOverflow && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => scrollByOne(-1)}
            aria-label="Previous testimonial"
            className="w-10 h-10 rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-[#01163B] hover:border-[#01163B] hover:text-white disabled:opacity-40 disabled:pointer-events-none inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!canNext}
            onClick={() => scrollByOne(1)}
            aria-label="Next testimonial"
            className="w-10 h-10 rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-[#01163B] hover:border-[#01163B] hover:text-white disabled:opacity-40 disabled:pointer-events-none inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

