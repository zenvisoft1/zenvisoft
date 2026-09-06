import React from 'react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { Mail } from 'lucide-react';
import { FacebookIcon, LinkedinIcon } from '@/components/ui/SocialIcons';

const TEAM_MEMBERS_LIST = [
  {
    id: '1',
    name: 'John Doe',
    role: 'Founder & CEO',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: '2',
    name: 'John Doe',
    role: 'Founder & CEO',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: '3',
    name: 'John Doe',
    role: 'Founder & CEO',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: '4',
    name: 'John Doe',
    role: 'Founder & CEO',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  },
];

export function TeamSection() {
  return (
    <section className="py-24 bg-white relative">
      <Container>
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto gap-4 mb-16">
          <Badge variant="outline" className="w-fit border-purple-500 text-purple-600">
            Our team
          </Badge>

          <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            Meet our team
          </h2>

          <p className="text-base text-zinc-600 font-normal leading-relaxed">
            The faces of wedevs who are actually turning visions into reality.
          </p>
        </div>

        {/* 4 Portrait Team Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TEAM_MEMBERS_LIST.map((member, idx) => (
            <div
              key={idx}
              className="relative h-[440px] rounded-3xl overflow-hidden shadow-sm border border-zinc-200/60 group"
            >
              {/* Background Full Photo */}
              <img
                src={member.imageUrl}
                alt={member.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {/* Dark Gradient Overlay & Bottom Info */}
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/30 to-transparent flex flex-col justify-end p-6">
                <h3 className="text-xl font-bold text-white leading-tight">{member.name}</h3>
                <p className="text-xs text-zinc-300 font-medium mt-1 mb-4">{member.role}</p>

                {/* Circular Social Buttons */}
                <div className="flex items-center gap-2.5">
                  <a
                    href="#"
                    className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-purple-600 transition-colors"
                  >
                    <FacebookIcon className="w-4 h-4" />
                  </a>
                  <a
                    href="#"
                    className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-purple-600 transition-colors font-bold text-xs"
                  >
                    <LinkedinIcon className="w-4 h-4" />
                  </a>
                  <a
                    href="#"
                    className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center hover:bg-purple-600 transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
