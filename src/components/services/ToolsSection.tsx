import React from 'react';
import Image from 'next/image';
import { Code2 } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import type { PublicServiceDTO } from '@/lib/data/services';
import { isNextOptimizableImage } from '@/lib/service-icons';
import { Reveal } from './Reveal';

export interface ToolsSectionProps {
  tools: PublicServiceDTO['tools'];
}

export function ToolsSection({ tools }: ToolsSectionProps) {
  const items = tools?.items ?? [];
  if (items.length === 0) {
    return null;
  }

  const heading = tools.heading || 'Technologies & tools we use';

  return (
    <section className="py-16 sm:py-20 bg-[#f8fafc] border-t border-zinc-200/60">
      <Container>
        <Reveal className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-blue-600 mb-2">
            Tech Stack
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
            {heading}
          </h2>
        </Reveal>

        <Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 max-w-5xl mx-auto">
            {items.map((tool, idx) => (
              <div
                key={`${tool.name}-${idx}`}
                className="rounded-2xl border border-zinc-200/80 bg-white p-5 flex flex-col items-center justify-center text-center gap-3 shadow-2xs hover:shadow-md hover:border-[#01163B]/25 hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-center p-2.5 shrink-0">
                  {tool.logo.url ? (
                    <Image
                      src={tool.logo.url}
                      alt={tool.name}
                      width={32}
                      height={32}
                      loading="lazy"
                      sizes="32px"
                      unoptimized={!isNextOptimizableImage(tool.logo.url)}
                      className="w-7 h-7 object-contain"
                    />
                  ) : (
                    <Code2
                      className="w-6 h-6 text-[#01163B]"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span className="text-xs sm:text-sm font-bold text-zinc-800">
                  {tool.name}
                </span>
              </div>
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

