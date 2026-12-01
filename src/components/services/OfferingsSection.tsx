import React from 'react';
import Image from 'next/image';
import { Layers } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import type { PublicServiceDTO } from '@/lib/data/services';
import { isNextOptimizableImage } from '@/lib/service-icons';
import { Reveal } from './Reveal';

export interface OfferingsSectionProps {
  offerings: PublicServiceDTO['offerings'];
}

export function OfferingsSection({ offerings }: OfferingsSectionProps) {
  if (!offerings || offerings.length === 0) {
    return null;
  }

  return (
    <section className="py-16 sm:py-20 bg-white">
      <Container>
        <Reveal className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-blue-600 mb-2.5">
            Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 tracking-tight">
            What We Offer
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {offerings.map((item, idx) => (
            <Reveal key={`${item.title}-${idx}`} delay={Math.min(idx * 0.06, 0.24)}>
              <div className="h-full rounded-2xl border border-zinc-200/80 bg-white overflow-hidden flex flex-col shadow-2xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="relative aspect-[16/11] w-full overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/70 to-slate-100 border-b border-zinc-100">
                  {item.image.url ? (
                    <Image
                      src={item.image.url}
                      alt={item.title}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      unoptimized={!isNextOptimizableImage(item.image.url)}
                      className="object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-2xl bg-[#01163B]/10 border border-[#01163B]/15 text-[#01163B] flex items-center justify-center">
                        <Layers className="w-6 h-6" aria-hidden="true" />
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col gap-2.5">
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

