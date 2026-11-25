import React from 'react';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { ArrowRight } from 'lucide-react';

const PROJECTS_PREVIEW = [
  {
    id: '1',
    title: 'AI-Powered Mobile App',
    description: 'Problem: High drop-offs during onboarding. Solution: Built predictive autofill and native biometric flows. Result: Cut customer onboarding time by [VERIFY: 60%] for a fintech startup.',
    imageUrl: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80',
    tags: ['Fintech', 'Mobile App', 'AI Engine'],
  },
  {
    id: '2',
    title: 'Analytics Dashboard',
    description: 'Problem: Siloed operational data caused reporting bottlenecks. Solution: Built unified sub-second pipeline and dashboard. Result: Gave operations teams real-time visibility, reducing reporting time by [VERIFY: 70%].',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    tags: ['Dashboard Design', 'Web Application', 'Real-Time Data'],
  },
  {
    id: '3',
    title: 'Voice-Controlled Smart Home Interface',
    description: 'Problem: High latency in multi-device network communication. Solution: Architected a local-first voice control hub. Result: Delivered a unified control panel used by [VERIFY: 10k+] devices.',
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    tags: ['IoT Systems', 'Voice UI/UX', 'Cloud Infrastructure'],
  },
];

export function ProjectsSection() {
  return (
    <section className="py-24 bg-white relative">
      <Container>
        {/* Section Top Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-16">
          <div className="flex flex-col gap-4 max-w-2xl">
            <Badge variant="outline" className="w-fit border-[#01163B] text-[#01163B]">
              Projects Preview
            </Badge>

            <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
              Real products. Measurable results.
            </h2>

            <p className="text-base text-zinc-600 font-normal leading-relaxed">
              Case studies of production software delivered with quantifiable business impact.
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

        {/* 3-Column Projects Grid (3 unique non-duplicated projects) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROJECTS_PREVIEW.map((project, idx) => (
            <div
              key={idx}
              className="bg-[#f8f8f9] border border-zinc-200/70 rounded-3xl p-4 flex flex-col justify-between gap-6 hover:shadow-lg transition-all duration-300 group"
            >
              {/* Image Thumbnail Header */}
              <div className="w-full h-56 rounded-2xl overflow-hidden bg-[#01163B]/10">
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
                      className="text-[10px] font-semibold px-3 py-1 rounded-full bg-[#01163B]/10 text-[#01163B]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Full Width Bottom Button */}
              <Link
                href="/projects"
                className="w-full py-2.5 rounded-full border border-zinc-200/80 bg-white hover:bg-[#01163B] hover:border-[#01163B] hover:text-white text-xs font-semibold text-zinc-800 text-center transition-all shadow-2xs cursor-pointer"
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
