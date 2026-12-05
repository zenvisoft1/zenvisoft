'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export interface HeroMotionProps {
  children: React.ReactNode;
}

/**
 * Single client animation boundary for the homepage hero.
 * - Uses scoped `gsap.context` cleanup.
 * - Never hides SSR HTML before JS runs (H1 paints immediately for LCP).
 * - Respects `prefers-reduced-motion: reduce`.
 */
export function HeroMotion({ children }: HeroMotionProps) {
  const scopeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      // H1 gentle slide-up without hiding initial opacity for instant LCP
      gsap.from('[data-hero-h1]', {
        y: 14,
        duration: 0.7,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform',
      });

      // Staggered fade-up for subtitle & CTA buttons
      gsap.from(['[data-hero-step="1"]', '[data-hero-step="2"]'], {
        y: 16,
        opacity: 0,
        duration: 0.7,
        delay: 0.1,
        stagger: 0.1,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
      });
    }, scope);

    return () => {
      ctx.revert();
    };
  }, []);

  return <div ref={scopeRef}>{children}</div>;
}
