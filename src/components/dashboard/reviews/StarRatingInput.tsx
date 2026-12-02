'use client';

import React, { useRef, useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StarRatingInputProps {
  id?: string;
  value: number;
  onChange: (rating: number) => void;
  disabled?: boolean;
}

const RATINGS = [1, 2, 3, 4, 5] as const;

export function StarRatingInput({
  id,
  value,
  onChange,
  disabled = false,
}: StarRatingInputProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const displayed = hoverRating ?? value;

  function focusAndSelect(nextRating: number) {
    const clamped = Math.max(1, Math.min(5, nextRating));
    onChange(clamped);
    buttonRefs.current[clamped - 1]?.focus();
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    starValue: number
  ) {
    if (disabled) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      focusAndSelect(starValue < 5 ? starValue + 1 : 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      focusAndSelect(starValue > 1 ? starValue - 1 : 5);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusAndSelect(1);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusAndSelect(5);
    }
  }

  return (
    <div
      id={id}
      role="radiogroup"
      aria-label="Client star rating"
      onMouseLeave={() => setHoverRating(null)}
      className="inline-flex items-center gap-3 rounded-xl border border-slate-800 bg-[#071430] px-4 h-11 w-fit"
    >
      <div className="flex items-center gap-1">
        {RATINGS.map((starValue, idx) => {
          const checked = value === starValue;
          const active = starValue <= displayed;

          return (
            <button
              key={starValue}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={`${starValue} out of 5 stars`}
              tabIndex={checked ? 0 : -1}
              disabled={disabled}
              onMouseEnter={() => {
                if (!disabled) setHoverRating(starValue);
              }}
              onClick={() => {
                if (!disabled) onChange(starValue);
              }}
              onKeyDown={(e) => handleKeyDown(e, starValue)}
              className="p-1 rounded-md transition-transform hover:scale-110 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Star
                className={cn(
                  'w-5 h-5 transition-colors',
                  active
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-transparent text-slate-600'
                )}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      <span
        aria-live="polite"
        className="text-xs font-semibold text-slate-300 border-l border-slate-800 pl-3"
      >
        {value} out of 5
      </span>
    </div>
  );
}

