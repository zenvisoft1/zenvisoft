import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, FolderKanban } from 'lucide-react';
import type { PublicProjectDTO } from '@/lib/data/projects';
import { PROJECT_BLUR_DATA_URL } from '@/lib/image-blur';
import { isNextOptimizableImage } from '@/lib/service-icons';

export interface CaseStudyCardProps {
  project: PublicProjectDTO;
}

export function CaseStudyCard({ project }: CaseStudyCardProps) {
  const topMetrics = project.metrics.slice(0, 2);

  return (
    <article className="relative bg-[#f8f8f9] border border-zinc-200/70 rounded-3xl p-4 flex flex-col justify-between gap-5 hover:bg-white hover:shadow-lg hover:border-[#01163B]/25 transition-all duration-300 group focus-within:ring-2 focus-within:ring-[#01163B] focus-within:ring-offset-2">
      <div className="flex flex-col gap-5">
        {/* Cover Image Header */}
        <div className="relative w-full h-56 rounded-2xl overflow-hidden bg-gradient-to-br from-[#01163B] via-[#092b6d] to-blue-700">
          {project.coverImage.url ? (
            <Image
              src={project.coverImage.url}
              alt={project.title}
              fill
              loading="lazy"
              placeholder="blur"
              blurDataURL={PROJECT_BLUR_DATA_URL}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              unoptimized={!isNextOptimizableImage(project.coverImage.url)}
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-blue-200">
              <FolderKanban className="w-10 h-10" aria-hidden="true" />
            </div>
          )}

          {project.category && (
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[11px] font-bold text-[#01163B] shadow-2xs">
              {project.category}
            </span>
          )}
        </div>

        {/* Title, Description, Top Metrics & Tags */}
        <div className="flex flex-col gap-3 px-2">
          <h3 className="text-lg font-bold text-zinc-900 group-hover:text-[#01163B] transition-colors leading-snug">
            <Link
              href={`/case-studies/${project.slug}`}
              className="focus:outline-none after:absolute after:inset-0 after:content-['']"
            >
              {project.title}
            </Link>
          </h3>

          <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed line-clamp-3">
            {project.shortDescription}
          </p>

          {/* Top 1-2 Impact Metrics */}
          {topMetrics.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {topMetrics.map((metric, idx) => (
                <span
                  key={`${metric.label}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 border border-blue-200/70 text-[11px] font-semibold text-[#01163B]"
                >
                  <span className="font-extrabold text-blue-700">
                    {metric.value}
                  </span>
                  <span className="text-zinc-600">{metric.label}</span>
                </span>
              ))}
            </div>
          )}

          {/* Tags */}
          {project.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {project.tags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] font-semibold px-3 py-1 rounded-full bg-[#01163B]/10 text-[#01163B]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Visual Action Bar */}
      <div className="w-full py-2.5 rounded-full border border-zinc-200/80 bg-white group-hover:bg-[#01163B] group-hover:border-[#01163B] group-hover:text-white text-xs font-semibold text-zinc-800 inline-flex items-center justify-center gap-1.5 transition-all shadow-2xs">
        <span>See details</span>
        <ArrowRight
          className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
          aria-hidden="true"
        />
      </div>
    </article>
  );
}

