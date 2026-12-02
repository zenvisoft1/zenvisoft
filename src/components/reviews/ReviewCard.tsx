import React from 'react';
import Image from 'next/image';
import { ExternalLink, Star } from 'lucide-react';
import type { PublicReviewDTO } from '@/lib/data/reviews';
import { getReviewSourceConfig } from '@/lib/review-sources';
import { isNextOptimizableImage } from '@/lib/service-icons';
import { cn } from '@/lib/utils';

export interface ReviewCardProps {
  review: PublicReviewDTO;
  className?: string;
  unoptimizedPreview?: boolean;
}

export function ReviewCard({
  review,
  className,
  unoptimizedPreview = false,
}: ReviewCardProps) {
  const displayName = review.clientName || 'Client Name';
  const roleLine = [review.clientRole, review.company]
    .filter(Boolean)
    .join(', ');
  const sourceConfig = getReviewSourceConfig(review.source);
  const safeRating = Math.max(1, Math.min(5, Math.round(review.rating || 5)));
  const hasAvatar = Boolean(review.avatarUrl?.trim());

  return (
    <article
      className={cn(
        'rounded-3xl border border-zinc-200/80 bg-white p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-2xs hover:-translate-y-1 hover:shadow-xl hover:border-[#01163B]/20 transition-all duration-300 h-full',
        className
      )}
    >
      <div className="space-y-4">
        {/* Top Row: Accessible Star Rating + Optional Verified Link */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="img"
            aria-label={`Rated ${safeRating} out of 5`}
            className="inline-flex items-center gap-1"
          >
            {[1, 2, 3, 4, 5].map((starIndex) => (
              <Star
                key={starIndex}
                className={cn(
                  'w-4 h-4',
                  starIndex <= safeRating
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-zinc-100 text-zinc-200'
                )}
                aria-hidden="true"
              />
            ))}
          </div>

          {review.sourceUrl && (
            <a
              href={review.sourceUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-[#01163B] hover:bg-[#01163B] hover:text-white border border-blue-100 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-1"
            >
              <span>{sourceConfig.verifiedLabel}</span>
              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Full Review Quote (never truncated) */}
        <blockquote className="text-sm sm:text-[15px] text-zinc-700 leading-relaxed font-normal">
          &ldquo;{review.message}&rdquo;
        </blockquote>
      </div>

      {/* Client Identity Footer */}
      <div className="pt-4 border-t border-zinc-100 flex items-center gap-3.5">
        {hasAvatar ? (
          <div className="relative w-11 h-11 rounded-full overflow-hidden border border-zinc-200 shrink-0 bg-slate-100">
            <Image
              src={review.avatarUrl}
              alt={displayName}
              fill
              loading="lazy"
              sizes="44px"
              unoptimized={
                unoptimizedPreview || !isNextOptimizableImage(review.avatarUrl)
              }
              className="object-cover"
            />
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="w-11 h-11 rounded-full bg-gradient-to-br from-[#01163B] via-[#092b6d] to-blue-600 text-white text-xs font-extrabold tracking-wider uppercase flex items-center justify-center shrink-0 shadow-xs"
          >
            {review.initials || 'CL'}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-zinc-900 truncate">
            {displayName}
          </p>
          {roleLine && (
            <p className="text-xs text-zinc-600 truncate mt-0.5">{roleLine}</p>
          )}
          {review.country && (
            <p className="text-[11px] font-medium text-zinc-400 truncate mt-0.5">
              {review.country}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

