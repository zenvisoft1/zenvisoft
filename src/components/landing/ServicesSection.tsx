import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { getPublishedServices } from '@/lib/data/services';
import { DEFAULT_SERVICES } from '@/lib/default-data';
import {
  isNextOptimizableImage,
  resolveServiceIcon,
} from '@/lib/service-icons';

interface LandingServiceCardItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  iconName: string;
  techs: string[];
  href: string;
}

export async function ServicesSection() {
  const publishedServices = await getPublishedServices();

  const items: LandingServiceCardItem[] =
    publishedServices.length > 0
      ? publishedServices.map((service) => ({
          id: service.id,
          title: service.title,
          description: service.shortDescription,
          imageUrl: service.cardImage.url || service.hero.image.url,
          iconName: service.icon,
          techs: service.tools.items.map((t) => t.name).slice(0, 5),
          href: `/services/${service.slug}`,
        }))
      : DEFAULT_SERVICES.map((fallback, idx) => ({
          id: fallback.slug || String(idx + 1),
          title: fallback.title,
          description: fallback.description,
          imageUrl: fallback.imageUrl,
          iconName: fallback.icon || 'Layers',
          techs: fallback.techs,
          href: `/services/${fallback.slug}`,
        }));

  return (
    <section className="py-24 bg-white relative">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column - Heading, Subtitle & View All Link */}
          <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-28">
            <Badge
              variant="outline"
              className="w-fit border-[#01163B] text-[#01163B]"
            >
              Our services
            </Badge>

            <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-[1.1]">
              Engineering built for products that scale.
            </h2>

            <p className="text-base text-zinc-600 font-normal leading-relaxed">
              From first prototype to production infrastructure, one senior team handles the full stack.
            </p>

            <div className="pt-1">
              <Link
                href="/services"
                className="group inline-flex items-center gap-2 h-11 px-6 rounded-full border border-zinc-300 bg-white hover:border-[#01163B] hover:bg-[#01163B] hover:text-white text-sm font-semibold text-[#01163B] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
              >
                <span>View all services</span>
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          {/* Right Column - Service Cards List */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {items.map((service) => {
              const Icon = resolveServiceIcon(service.iconName);

              return (
                <article
                  key={service.id}
                  className="group relative bg-[#f8f8f9] border border-zinc-200/80 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6 hover:bg-white hover:shadow-lg hover:border-[#01163B]/25 transition-all duration-300 focus-within:ring-2 focus-within:ring-[#01163B] focus-within:ring-offset-2"
                >
                  {/* Image Preview Thumbnail */}
                  <div className="relative w-full sm:w-40 aspect-[16/11] sm:aspect-auto sm:h-32 rounded-2xl overflow-hidden shrink-0 bg-gradient-to-br from-[#01163B] via-[#092b6d] to-blue-700">
                    {service.imageUrl ? (
                      <Image
                        src={service.imageUrl}
                        alt={service.title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, 160px"
                        unoptimized={!isNextOptimizableImage(service.imageUrl)}
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-blue-200">
                        <Icon className="w-8 h-8" aria-hidden="true" />
                      </div>
                    )}
                  </div>

                  {/* Content Details */}
                  <div className="flex-1 flex flex-col gap-2 w-full">
                    <h3 className="text-lg sm:text-xl font-bold text-zinc-900 group-hover:text-[#01163B] transition-colors">
                      <Link
                        href={service.href}
                        className="focus:outline-none after:absolute after:inset-0 after:content-['']"
                      >
                        {service.title}
                      </Link>
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed line-clamp-2">
                      {service.description}
                    </p>

                    {/* Tech badges */}
                    {service.techs.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {service.techs.map((tech) => (
                          <span
                            key={tech}
                            className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white text-zinc-700 border border-zinc-200"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* See Details Action Indicator */}
                  <div className="shrink-0 w-full sm:w-auto flex justify-end">
                    <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-zinc-800 border border-zinc-300 bg-white group-hover:bg-[#01163B] group-hover:border-[#01163B] group-hover:text-white transition-all">
                      <span>See details</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
