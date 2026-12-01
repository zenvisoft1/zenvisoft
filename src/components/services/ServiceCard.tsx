import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { PublicServiceDTO } from '@/lib/data/services';
import {
  isNextOptimizableImage,
  resolveServiceIcon,
} from '@/lib/service-icons';

export interface ServiceCardProps {
  service: Pick<
    PublicServiceDTO,
    'title' | 'slug' | 'shortDescription' | 'icon' | 'cardImage' | 'hero'
  >;
}

export function ServiceCard({ service }: ServiceCardProps) {
  const Icon = resolveServiceIcon(service.icon);
  const imageUrl = service.cardImage.url || service.hero.image.url;

  return (
    <article className="group relative rounded-3xl border border-zinc-200/80 bg-white overflow-hidden flex flex-col shadow-2xs hover:-translate-y-1.5 hover:shadow-xl hover:border-[#01163B]/25 transition-all duration-300 focus-within:ring-2 focus-within:ring-[#01163B] focus-within:ring-offset-2">
      {/* Fixed Aspect-Ratio Card Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#01163B] via-[#092b6d] to-blue-700">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={service.title}
            fill
            loading="lazy"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized={!isNextOptimizableImage(imageUrl)}
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:22px_22px]" />
            <div className="relative w-16 h-16 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center text-blue-200">
              <Icon className="w-8 h-8" aria-hidden="true" />
            </div>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
        <div className="flex flex-col gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 border border-blue-100/90 flex items-center justify-center group-hover:bg-[#01163B] group-hover:text-white group-hover:border-[#01163B] transition-colors duration-200 shrink-0">
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>

          <h3 className="text-xl font-bold text-zinc-900 group-hover:text-[#01163B] transition-colors leading-snug">
            <Link
              href={`/services/${service.slug}`}
              className="focus:outline-none after:absolute after:inset-0 after:content-['']"
            >
              {service.title}
            </Link>
          </h3>

          <p className="text-sm text-zinc-600 leading-relaxed line-clamp-3">
            {service.shortDescription}
          </p>
        </div>

        <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-sm font-semibold text-[#01163B] group-hover:text-blue-600 transition-colors">
          <span>Learn more</span>
          <ArrowRight
            className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200"
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  );
}

