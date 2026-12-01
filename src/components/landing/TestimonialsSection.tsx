import React from 'react';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { getPublicTestimonials } from '@/lib/queries';
import { isNextOptimizableImage } from '@/lib/service-icons';

export async function TestimonialsSection() {
  const testimonials = (await getPublicTestimonials()).slice(0, 4);

  return (
    <section className="py-24 bg-white relative">
      <Container>
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto gap-4 mb-16">
          <Badge variant="outline" className="w-fit border-[#01163B] text-[#01163B]">
            Testimonials
          </Badge>

          <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            Don't just take our word for it.
          </h2>

          <p className="text-base text-zinc-600 font-normal leading-relaxed">
            Hear from the founders and engineering leaders whose products we build and scale.
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="bg-[#f8f8f9] border border-zinc-200/70 rounded-3xl p-6 flex flex-col justify-between gap-6 hover:shadow-md transition-all duration-300"
            >
              <div>
                {/* Quotation Icon */}
                <div className="text-3xl font-serif font-extrabold text-zinc-900 leading-none">
                  “
                </div>

                {/* Rating Stars */}
                <div className="flex items-center gap-1 text-amber-400 my-3">
                  {[...Array(item.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                {/* Quote Text */}
                <p className="text-xs text-zinc-600 leading-relaxed font-medium">
                  {item.quote}
                </p>
              </div>

              {/* Author Footer */}
              <div className="flex items-center gap-3 pt-4 border-t border-zinc-200/60">
                {item.avatarUrl ? (
                  <Image
                    src={item.avatarUrl}
                    alt={item.author}
                    width={40}
                    height={40}
                    loading="lazy"
                    sizes="40px"
                    unoptimized={!isNextOptimizableImage(item.avatarUrl)}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#01163B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {item.author.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-zinc-900">{item.author}</span>
                  <span className="text-[11px] text-zinc-500 font-medium">{item.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
