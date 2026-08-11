import React from 'react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';

const TESTIMONIALS_LIST = [
  {
    id: '1',
    quote: 'Aria Montgomery provided outstanding software development services, delivering innovative solutions tailored to our needs.',
    author: 'Lena Carter',
    role: 'Creative Director',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
  },
  {
    id: '2',
    quote: "Elliot Harper's team impressed us with their professionalism and timely project delivery.",
    author: 'Jordan Blake',
    role: 'Product Manager',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
  },
  {
    id: '3',
    quote: "Nina Patel's agency offered exceptional support and creative software designs that boosted our business.",
    author: 'Sofia Kim',
    role: 'UX Designer',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
  },
  {
    id: '4',
    quote: 'Marcus Lee led a skilled team that consistently exceeded our expectations with quality software solutions.',
    author: 'Ethan Brooks',
    role: 'Business Consultant',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-24 bg-white relative">
      <Container>
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto gap-4 mb-16">
          <Badge variant="outline" className="w-fit border-purple-500 text-purple-600">
            Testimonials
          </Badge>

          <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            Don't just take our word for it.
          </h2>

          <p className="text-base text-zinc-600 font-normal leading-relaxed">
            Hear from the founders and product managers we've worked with to bring their visions to life.
          </p>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TESTIMONIALS_LIST.map((item) => (
            <div
              key={item.id}
              className="bg-[#f8f8f9] border border-zinc-200/70 rounded-3xl p-6 flex flex-col justify-between gap-6 hover:shadow-md transition-all duration-300"
            >
              <div>
                {/* Quotation Icon */}
                <div className="text-3xl font-serif font-extrabold text-zinc-900 leading-none">
                  “
                </div>

                {/* 5 Stars */}
                <div className="flex items-center gap-1 text-amber-400 my-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                {/* Quote Text */}
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {item.quote}
                </p>
              </div>

              {/* Author Footer */}
              <div className="flex items-center gap-3 pt-4 border-t border-zinc-200/60">
                <img
                  src={item.avatarUrl}
                  alt={item.author}
                  className="w-10 h-10 rounded-full object-cover shrink-0"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-zinc-900">{item.author}</span>
                  <span className="text-[11px] text-zinc-400 font-medium">{item.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Slider Circular Navigation Buttons */}
        <div className="flex items-center justify-center gap-3 mt-10">
          <button className="w-10 h-10 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 hover:bg-white transition-colors cursor-pointer">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button className="w-10 h-10 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 hover:bg-white transition-colors cursor-pointer">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </Container>
    </section>
  );
}
