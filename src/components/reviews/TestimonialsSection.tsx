import React from 'react';
import Link from 'next/link';
import { ArrowRight, Star } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Reveal } from '@/components/services/Reveal';
import { Badge } from '@/components/ui/Badge';
import {
  getReviewStats,
  type PublicReviewDTO,
} from '@/lib/data/reviews';
import { ReviewCard } from './ReviewCard';
import { TestimonialsCarousel } from './TestimonialsCarousel';

export interface TestimonialsSectionProps {
  reviews: PublicReviewDTO[];
  variant?: 'grid' | 'carousel';
  title?: string;
  subtitle?: string;
}

export async function TestimonialsSection({
  reviews,
  variant = 'grid',
  title = 'What our clients say',
  subtitle = 'Feedback from founders, CTOs, and product leaders who trusted Zenvisoft to ship critical software.',
}: TestimonialsSectionProps) {
  if (!reviews || reviews.length === 0) {
    return null;
  }

  const stats = await getReviewStats();
  const showSummary = stats.count >= 3;

  return (
    <section className="py-20 sm:py-24 bg-[#f8fafc] border-y border-zinc-200/60 relative">
      <Container>
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto gap-4 mb-14">
          <Badge
            variant="outline"
            className="w-fit border-[#01163B] text-[#01163B]"
          >
            Client Reviews
          </Badge>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            {title}
          </h2>

          <p className="text-base sm:text-lg text-zinc-600 font-normal leading-relaxed max-w-2xl">
            {subtitle}
          </p>

          {/* Summary Line — shown strictly when >= 3 visible reviews exist */}
          {showSummary && (
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-zinc-200/90 shadow-2xs mt-1">
              <div
                className="flex items-center gap-0.5 text-amber-400"
                aria-hidden="true"
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
              <span className="text-xs sm:text-sm font-bold text-zinc-900">
                {stats.averageRating.toFixed(1)} / 5.0
              </span>
              <span className="text-xs text-zinc-500">
                across {stats.count} verified reviews
              </span>
            </div>
          )}
        </div>

        {variant === 'carousel' ? (
          <div className="space-y-8">
            <TestimonialsCarousel reviews={reviews} />
            <div className="text-center">
              <Link
                href="/reviews"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#01163B] hover:text-blue-600 transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
              >
                <span>Read all client reviews</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review, idx) => (
              <Reveal
                key={review.id}
                delay={Math.min((idx % 3) * 0.06, 0.18)}
                className="h-full"
              >
                <ReviewCard review={review} />
              </Reveal>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}

