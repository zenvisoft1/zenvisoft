'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { MessageCircle } from 'lucide-react';
import { getWhatsAppLink } from '@/lib/whatsapp';
import { useSiteSettings } from '@/providers/SettingsProvider';

export interface HeroMotionProps {
  children: React.ReactNode;
}

/**
 * Single client animation boundary for the homepage hero.
 * - Uses scoped `gsap.context` cleanup (zero extra npm dependencies).
 * - Never hides SSR HTML before JS runs (H1 paints immediately for LCP).
 * - Respects `prefers-reduced-motion: reduce` (everything visible immediately).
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

    let cleanupParallax: (() => void) | undefined;

    const ctx = gsap.context(() => {
      // 1. Staggered fade-up for non-LCP copy elements (safe gsap.from pattern)
      const fadeElements = [
        '[data-hero-step="2"]',
        '[data-hero-step="3"]',
        '[data-hero-step="4"]',
      ];

      fadeElements.forEach((selector, index) => {
        const delay = (index + 1) * 0.08;
        gsap.from(selector, {
          y: 16,
          opacity: 0,
          duration: 0.7,
          delay,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'transform,opacity',
        });
      });

      // 2. H1 gentle motion WITHOUT dropping opacity to 0 so LCP paints on frame 1
      gsap.from('[data-hero-h1]', {
        y: 12,
        duration: 0.7,
        delay: 0,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform',
      });

      // 3. Soft marker highlight draw-in once (scaleX 0 -> 1 from left)
      gsap.fromTo(
        '[data-hero-marker]',
        { '--marker-scale': 0 },
        {
          '--marker-scale': 1,
          duration: 0.75,
          delay: 0.18,
          ease: 'power3.out',
        }
      );

      // 4. Right visual composition slides in slightly after left content
      gsap.from('[data-hero-visual]', {
        y: 22,
        opacity: 0,
        duration: 0.8,
        delay: 0.22,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'transform,opacity',
      });

      // 5. Slow continuous float loops on the 2 corner floating cards
      gsap.to('[data-hero-float="1"]', {
        y: -5,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('[data-hero-float="2"]', {
        y: 5,
        duration: 3.8,
        delay: 0.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      // 6. Subtle desktop-only pointer parallax (small range)
      const isDesktopFinePointer = window.matchMedia(
        '(min-width: 1024px) and (hover: hover)'
      ).matches;

      const parallaxTarget = scope.querySelector<HTMLElement>(
        '[data-hero-parallax]'
      );

      if (isDesktopFinePointer && parallaxTarget) {
        const xTo = gsap.quickTo(parallaxTarget, 'x', {
          duration: 0.6,
          ease: 'power2.out',
        });
        const yTo = gsap.quickTo(parallaxTarget, 'y', {
          duration: 0.6,
          ease: 'power2.out',
        });

        const handlePointerMove = (event: MouseEvent) => {
          const rect = scope.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const normX = (event.clientX - rect.left) / rect.width - 0.5;
          const normY = (event.clientY - rect.top) / rect.height - 0.5;
          xTo(normX * 12);
          yTo(normY * 10);
        };

        const handlePointerLeave = () => {
          xTo(0);
          yTo(0);
        };

        scope.addEventListener('mousemove', handlePointerMove, {
          passive: true,
        });
        scope.addEventListener('mouseleave', handlePointerLeave, {
          passive: true,
        });

        cleanupParallax = () => {
          scope.removeEventListener('mousemove', handlePointerMove);
          scope.removeEventListener('mouseleave', handlePointerLeave);
        };
      }
    }, scope);

    return () => {
      cleanupParallax?.();
      ctx.revert();
    };
  }, []);

  return <div ref={scopeRef}>{children}</div>;
}

/**
 * Secondary hero button wired to Site Settings WhatsApp number via `useSiteSettings()`.
 */
export function HeroWhatsAppButton() {
  const { whatsappNumber } = useSiteSettings();
  const href = getWhatsAppLink(undefined, whatsappNumber);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Zenvisoft on WhatsApp (opens in a new tab)"
      className="inline-flex items-center justify-center gap-2.5 min-h-12 px-6 py-3 rounded-full border border-slate-300 bg-white text-[#01163B] text-sm sm:text-[15px] font-semibold shadow-2xs hover:border-[#01163B] hover:bg-slate-50/90 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
    >
      <MessageCircle
        className="w-4 h-4 text-emerald-600 shrink-0"
        aria-hidden="true"
      />
      <span>Chat on WhatsApp</span>
    </a>
  );
}
