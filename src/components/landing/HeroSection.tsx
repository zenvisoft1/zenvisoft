import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
import { StatsStrip } from '@/components/shared/StatsStrip';
import { HeroMotion, HeroWhatsAppButton } from './hero/HeroClient';
import { HeroVisual } from './hero/HeroVisual';

// ============================================================================
// Editable Hero Copy Constants
// ============================================================================

export const HERO_HEADLINE = {
  prefix: 'Ship production-grade',
  highlight: 'SaaS and AI products',
  suffix: 'in weeks, not quarters.',
} as const;

export const HERO_SUBTEXT =
  'Senior engineers who own architecture, design systems, and DevOps end to end, so your team ships faster without extra hiring.';

export const HERO_TRUST_ITEMS = [
  'Free consultation',
  'Reply within 24 hours',
  'NDA available on request',
] as const;

// Rounded soft-marker SVG data URI (8px radius, bg-blue-500/10) so scaleX 0->1 stays rounded on every line
const SOFT_MARKER_BG_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='100%25' height='100%25' rx='8' ry='8' fill='%233b82f6' fill-opacity='0.10'/%3E%3C/svg%3E\")";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-x-clip bg-white py-10 lg:min-h-[calc(100svh-5rem)] lg:flex lg:flex-col lg:items-center lg:justify-center lg:py-8 xl:py-10"
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <HeroMotion>
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.38fr)_minmax(0,1fr)] gap-12 lg:gap-10 xl:gap-14 items-center">
            {/* Left Column (~58% on desktop): Copy, CTAs, Micro-trust, Tech Strip */}
            <div className="flex flex-col items-start text-left">
              {/* 1. Balanced Primary H1 (3 balanced lines on desktop, solid #0a1a44 text on soft rounded marker) */}
              <h1
                id="hero-heading"
                data-hero-h1
                className="text-4xl lg:text-5xl xl:text-[3.4rem] font-extrabold text-slate-950 tracking-tight leading-[1.1] text-balance"
              >
                {HERO_HEADLINE.prefix}{' '}
                <span
                  data-hero-marker
                  style={
                    {
                      '--marker-scale': 1,
                      backgroundImage: SOFT_MARKER_BG_URI,
                      backgroundSize:
                        'calc(var(--marker-scale, 1) * 100%) 100%',
                      backgroundPosition: 'left center',
                    } as React.CSSProperties
                  }
                  className="inline box-decoration-clone bg-no-repeat rounded-lg px-2 py-0.5 -mx-0.5 text-[#0a1a44]"
                >
                  {HERO_HEADLINE.highlight}
                </span>{' '}
                {HERO_HEADLINE.suffix}
              </h1>

              {/* 3. Subtext */}
              <p
                data-hero-step="2"
                className="mt-4 max-w-xl text-base sm:text-lg text-gray-600 leading-relaxed"
              >
                {HERO_SUBTEXT}
              </p>

              {/* 4. Primary & Secondary Action Buttons (min-h 48px) */}
              <div
                data-hero-step="3"
                className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto"
              >
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 min-h-12 px-7 py-3 rounded-full bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white text-sm sm:text-[15px] font-semibold shadow-md shadow-[#01163B]/20 hover:shadow-lg hover:shadow-[#01163B]/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
                >
                  <span>Get a Free Estimate</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>

                <HeroWhatsAppButton />
              </div>

              {/* 5. Micro-Trust Line */}
              <ul
                data-hero-step="4"
                aria-label="Engagement assurances"
                className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[13px] font-medium text-slate-600"
              >
                {HERO_TRUST_ITEMS.map((item) => (
                  <li key={item} className="inline-flex items-center gap-1.5">
                    <span className="h-4 w-4 rounded-full bg-emerald-50 border border-emerald-200/90 text-emerald-700 inline-flex items-center justify-center shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[2.75]" aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

            </div>

            {/* Right Column (~42% on desktop; ~90% width below copy on mobile) */}
            <div className="w-[92%] sm:w-[90%] max-w-lg lg:w-full lg:max-w-none mx-auto">
              <HeroVisual />
            </div>
          </div>
        </HeroMotion>

        {/* Bottom of Hero: Verified StatsStrip (renders ONLY when settings.stats.showStats is true & values > 0) */}
        <StatsStrip className="pt-14 pb-0 px-0" />
      </div>
    </section>
  );
}
