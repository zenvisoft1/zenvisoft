import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import type { PublicServiceDTO } from '@/lib/data/services';
import { Reveal } from './Reveal';
import { ServiceCard } from './ServiceCard';

export interface RelatedServicesProps {
  services: PublicServiceDTO[];
}

export function RelatedServices({ services }: RelatedServicesProps) {
  if (!services || services.length === 0) {
    return null;
  }

  return (
    <section className="py-16 sm:py-20 bg-[#f8fafc] border-t border-zinc-200/70">
      <Container>
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-blue-600 mb-2">
              More Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
              Explore Related Services
            </h2>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#01163B] hover:text-blue-600 transition-colors rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] w-fit"
          >
            <span>View all services</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, idx) => (
            <Reveal key={service.id} delay={idx * 0.06}>
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

