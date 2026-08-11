import React from 'react';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { ArrowRight } from 'lucide-react';

const PROJECTS_PREVIEW = [
  {
    id: '1',
    title: 'Ai powered mobile app design.',
    description: 'Explore the AI-powered mobile app designs we\'ve created to deliver smart, intuitive digital experiences for our clients.',
    imageUrl: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80',
    tags: ['Ux - Ui Design', 'Mobile app', 'Ai'],
  },
  {
    id: '2',
    title: 'Interactive web dashboard prototypes.',
    description: 'Crafting dynamic, data-driven web dashboards that enhance user engagement and deliver actionable insights.',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    tags: ['Dashboard Design', 'Web application'],
  },
  {
    id: '3',
    title: 'Voice-controlled smart home interfaces.',
    description: 'Designing seamless voice-enabled control panels for smarter, more accessible home automation experiences.',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    tags: ['Voice UI/UX', 'Smart home', 'Voice AI'],
  },
  {
    id: '4',
    title: 'Ai powered mobile app design.',
    description: 'Explore the AI-powered mobile app designs we\'ve created to deliver smart, intuitive digital experiences for our clients.',
    imageUrl: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80',
    tags: ['Ux - Ui Design', 'Mobile app', 'Ai'],
  },
  {
    id: '5',
    title: 'Interactive web dashboard prototypes.',
    description: 'Crafting dynamic, data-driven web dashboards that enhance user engagement and deliver actionable insights.',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    tags: ['Dashboard Design', 'Web application'],
  },
  {
    id: '6',
    title: 'Voice-controlled smart home interfaces.',
    description: 'Designing seamless voice-enabled control panels for smarter, more accessible home automation experiences.',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    tags: ['Voice UI/UX', 'Smart home', 'Voice AI'],
  },
];

export function ProjectsSection() {
  return (
    <section className="py-24 bg-white relative">
      <Container>
        {/* Section Top Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-16">
          <div className="flex flex-col gap-4 max-w-2xl">
            <Badge variant="outline" className="w-fit border-purple-500 text-purple-600">
              Projects Preview
            </Badge>

            <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
              Our work speaks louder than words.
            </h2>

            <p className="text-base text-zinc-600 font-normal leading-relaxed">
              Take a look at some of the digital experiences we've crafted for our partners.
            </p>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-zinc-800 border border-zinc-200 bg-white hover:bg-zinc-50 transition-colors shadow-2xs"
          >
            <span>See all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 3-Column Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROJECTS_PREVIEW.map((project, idx) => (
            <div
              key={idx}
              className="bg-[#f8f8f9] border border-zinc-200/70 rounded-3xl p-4 flex flex-col justify-between gap-6 hover:shadow-lg transition-all duration-300 group"
            >
              {/* Image Thumbnail Header */}
              <div className="w-full h-56 rounded-2xl overflow-hidden bg-purple-100">
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Details & Tags */}
              <div className="flex flex-col gap-3 px-2">
                <h3 className="text-lg font-bold text-zinc-900 leading-snug">
                  {project.title}
                </h3>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  {project.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-semibold px-3 py-1 rounded-full bg-purple-100/70 text-purple-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Full Width Bottom Button */}
              <Link
                href="/projects"
                className="w-full py-2.5 rounded-full border border-zinc-200/80 bg-white hover:bg-purple-50 hover:border-purple-300 hover:text-purple-600 text-xs font-semibold text-zinc-800 text-center transition-all shadow-2xs"
              >
                See details
              </Link>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
