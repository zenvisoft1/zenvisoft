import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, FolderKanban } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { getPublicProjects } from '@/lib/queries';
import { isNextOptimizableImage } from '@/lib/service-icons';

export async function ProjectsSection() {
  const projects = (await getPublicProjects()).slice(0, 6);

  return (
    <section className="py-24 bg-white relative">
      <Container>
        {/* Section Top Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-16">
          <div className="flex flex-col gap-4 max-w-2xl">
            <Badge variant="outline" className="w-fit border-[#01163B] text-[#01163B]">
              Case Studies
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

        {/* 3-Column Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-[#f8f8f9] border border-zinc-200/70 rounded-3xl p-4 flex flex-col justify-between gap-6 hover:shadow-lg transition-all duration-300 group"
            >
              {/* Image Thumbnail Header */}
              <div className="relative w-full h-56 rounded-2xl overflow-hidden bg-gradient-to-br from-[#01163B] via-[#092b6d] to-blue-700">
                {project.imageUrl ? (
                  <Image
                    src={project.imageUrl}
                    alt={project.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    unoptimized={!isNextOptimizableImage(project.imageUrl)}
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-blue-200">
                    <FolderKanban className="w-10 h-10" aria-hidden="true" />
                  </div>
                )}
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
                href={project.liveUrl || '/projects'}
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
