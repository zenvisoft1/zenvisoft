import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import type { PublicServiceDTO } from '@/lib/data/services';
import {
  isNextOptimizableImage,
  resolveServiceIcon,
} from '@/lib/service-icons';
import { Reveal } from './Reveal';
import { WhyChooseAccordion } from './WhyChooseAccordion';

export interface WhyChooseSectionProps {
  service: PublicServiceDTO;
}

export function WhyChooseSection({ service }: WhyChooseSectionProps) {
  const items = service.whyChoose?.items ?? [];
  if (items.length === 0) {
    return null;
  }

  const Icon = resolveServiceIcon(service.icon);
  const sideImageUrl =
    service.hero.image.url ||
    service.offerings.find((o) => o.image.url)?.image.url ||
    service.cardImage.url;

  const heading = service.whyChoose.heading || 'Why partner with Zenvisoft?';

  return (
    <section className="py-16 sm:py-24 bg-white">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Visual Column */}
          <Reveal className="lg:col-span-5">
            <div className="relative aspect-[4/4.3] w-full rounded-3xl overflow-hidden border border-zinc-200/80 shadow-xl bg-gradient-to-br from-[#01163B] via-[#082766] to-blue-700">
              {sideImageUrl ? (
                <Image
                  src={sideImageUrl}
                  alt={heading}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  unoptimized={!isNextOptimizableImage(sideImageUrl)}
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center gap-4">
                  <div className="w-20 h-20 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center text-white">
                    <Icon className="w-10 h-10" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-blue-100 max-w-xs">
                    Senior engineering standards built into every milestone.
                  </p>
                </div>
              )}

              {/* Subtle Bottom Badge */}
              <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-[#01163B]/90 backdrop-blur-md border border-white/15 p-4 text-white flex items-center gap-3.5 shadow-lg">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold leading-snug">
                    Production-Grade Delivery
                  </p>
                  <p className="text-[11px] text-blue-200/80">
                    Clean architecture, weekly demos &amp; transparent milestones
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right Numbered Accordion Column */}
          <Reveal className="lg:col-span-7 flex flex-col gap-6" delay={0.08}>
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-blue-600 mb-2">
                Why Zenvisoft
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 tracking-tight">
                {heading}
              </h2>
            </div>

            <WhyChooseAccordion items={items} />

            <div className="pt-2">
              <Link
                href={`/contact?service=${encodeURIComponent(service.slug)}`}
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white text-sm font-semibold shadow-md shadow-[#01163B]/20 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
              >
                <span>Get a Free Estimate</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

