import React from 'react';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { getPublicServices } from '@/lib/queries';

export async function ServicesSection() {
  const services = await getPublicServices();

  return (
    <section className="py-24 bg-white relative">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column - Heading & Subtitle */}
          <div className="lg:col-span-5 flex flex-col gap-6 sticky top-28">
            <Badge variant="outline" className="w-fit border-[#01163B] text-[#01163B]">
              Our services
            </Badge>

            <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-[1.1]">
              Engineering built for products that scale.
            </h2>

            <p className="text-base text-zinc-600 font-normal leading-relaxed">
              From first prototype to production infrastructure, one senior team handles the full stack.
            </p>
          </div>

          {/* Right Column - Service Cards List */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {services.map((service) => (
              <div
                key={service.id}
                className="bg-[#f8f8f9] border border-zinc-200/70 rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-6 hover:shadow-md transition-all duration-300"
              >
                {/* Image Preview Thumbnail */}
                <div className="w-full sm:w-36 h-32 rounded-2xl overflow-hidden shrink-0 bg-zinc-200">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Content Details */}
                <div className="flex-1 flex flex-col gap-2">
                  <h3 className="text-xl font-bold text-zinc-900">{service.title}</h3>
                  <p className="text-xs text-zinc-600 leading-relaxed">{service.description}</p>

                  {/* Tech badges */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {service.techs.map((tech) => (
                      <span
                        key={tech}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-zinc-700 border border-zinc-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* See Details Action Button */}
                <div className="shrink-0 w-full sm:w-auto flex justify-end">
                  <Link
                    href={`/services#${service.slug}`}
                    className="inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-semibold text-zinc-800 border border-zinc-300 bg-white hover:bg-[#01163B] hover:border-[#01163B] hover:text-white transition-all cursor-pointer"
                  >
                    See details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
