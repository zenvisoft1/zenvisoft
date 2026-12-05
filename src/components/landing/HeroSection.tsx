import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { StatsStrip } from '@/components/shared/StatsStrip';
import { HeroMotion } from './hero/HeroClient';

// ============================================================================
// Editable Hero Copy Constants
// ============================================================================

export const HERO_HEADLINE_LINES = [
  'Ship Production-Grade',
  'SaaS & AI Products',
  'That Scale.',
] as const;

export const HERO_SUBTEXT =
  'Senior engineers who own architecture, design systems, and DevOps end to end, so your team ships faster without extra hiring.';

export function HeroSection() {
  return (
    <>
      <section
        aria-labelledby="hero-heading"
        className="relative isolate overflow-hidden bg-[#020817] text-white py-20 sm:py-28 lg:py-0 lg:min-h-[calc(100svh-5rem)] flex flex-col items-center justify-center"
      >
        {/* Left Atmospheric Brand Glow (Zenvisoft Electric Blue + Deep Navy) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-32 sm:-left-20 top-1/2 -translate-y-1/2 w-[520px] sm:w-[760px] h-[520px] sm:h-[680px] rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.26),rgba(1,22,59,0.44)_45%,transparent_100%)] blur-2xl -z-10"
        />

        {/* Subtle Secondary Deep Navy Horizon Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-10%] top-[-15%] w-[460px] h-[460px] rounded-full bg-[radial-gradient(closest-side,rgba(1,22,59,0.42),transparent_100%)] blur-3xl -z-10"
        />

        <div className="w-full max-w-5xl mx-auto px-5 sm:px-8">
          <HeroMotion>
            <div className="flex flex-col items-center text-center mx-auto">
              {/* Balanced 3-Line Centered H1 (LCP element renders immediately without hiding) */}
              <h1
                id="hero-heading"
                data-hero-h1
                className="text-[2.35rem] leading-[1.08] sm:text-5xl sm:leading-[1.07] md:text-6xl md:leading-[1.06] lg:text-[4.15rem] xl:text-[4.5rem] font-extrabold text-white tracking-[-0.03em] text-balance"
              >
                {HERO_HEADLINE_LINES.map((line, index) => (
                  <React.Fragment key={line}>
                    <span className="inline-block">{line}</span>
                    {index < HERO_HEADLINE_LINES.length - 1 && (
                      <br className="hidden sm:inline" />
                    )}
                    {index < HERO_HEADLINE_LINES.length - 1 && ' '}
                  </React.Fragment>
                ))}
              </h1>

              {/* Centered Supporting Subtitle */}
              <p
                data-hero-step="1"
                className="mt-6 sm:mt-7 max-w-2xl text-base sm:text-lg text-slate-400 font-normal leading-relaxed"
              >
                {HERO_SUBTEXT}
              </p>

              {/* Centered Dual Pill CTAs */}
              <div
                data-hero-step="2"
                className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4 w-full sm:w-auto"
              >
                <Link
                  href="/contact"
                  className="group inline-flex items-center justify-center gap-2.5 min-h-12 px-7 py-3 rounded-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm sm:text-[15px] font-semibold shadow-[0_8px_30px_-6px_rgba(37,99,235,0.55)] hover:shadow-[0_12px_34px_-4px_rgba(37,99,235,0.7)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#020817]"
                >
                  <span>Send Message</span>
                  <ArrowRight
                    className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform duration-200"
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/projects"
                  className="inline-flex items-center justify-center min-h-12 px-7 py-3 rounded-full border border-white/15 bg-white/[0.04] text-white text-sm sm:text-[15px] font-semibold hover:border-blue-400/50 hover:bg-white/[0.1] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#020817]"
                >
                  View Our Work
                </Link>
              </div>
            </div>
          </HeroMotion>
        </div>
      </section>

      {/* Optional Verified StatsStrip (renders ONLY when settings.stats.showStats is true & values > 0) */}
      <StatsStrip className="pt-12 pb-2" />
    </>
  );
}
