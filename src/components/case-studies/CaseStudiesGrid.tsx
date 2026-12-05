'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FolderKanban } from 'lucide-react';
import type { PublicProjectDTO } from '@/lib/data/projects';
import { cn } from '@/lib/utils';
import { CaseStudyCard } from './CaseStudyCard';

export interface CaseStudiesGridProps {
  projects: PublicProjectDTO[];
}

export function CaseStudiesGrid({ projects }: CaseStudiesGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const p of projects) {
      if (p.category?.trim()) unique.add(p.category.trim());
    }
    return Array.from(unique);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  if (projects.length === 0) {
    return (
      <div className="max-w-xl mx-auto rounded-3xl border border-zinc-200/80 bg-zinc-50/70 p-12 sm:p-16 text-center flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#01163B]/10 border border-[#01163B]/15 text-[#01163B] flex items-center justify-center">
          <FolderKanban className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-zinc-900">
          Case studies are coming soon
        </h2>
        <p className="text-sm text-zinc-600 max-w-md leading-relaxed">
          No published case studies are available yet. Get in touch to discuss our engineering capabilities and relevant examples.
        </p>
        <Link
          href="/contact"
          className="mt-2 inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#01163B] text-white text-xs sm:text-sm font-semibold hover:bg-[#092b6d] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
        >
          <span>Start a Project</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Category Filter Tabs */}
      {categories.length > 1 && (
        <div
          role="tablist"
          aria-label="Filter case studies by category"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'All'}
            onClick={() => setSelectedCategory('All')}
            className={cn(
              'h-10 px-4 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]',
              selectedCategory === 'All'
                ? 'bg-[#01163B] text-white border-[#01163B] shadow-xs'
                : 'bg-white text-zinc-600 border-zinc-200 hover:border-[#01163B]/40 hover:text-[#01163B]'
            )}
          >
            All Case Studies
          </button>

          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'h-10 px-4 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]',
                  active
                    ? 'bg-[#01163B] text-white border-[#01163B] shadow-xs'
                    : 'bg-white text-zinc-600 border-zinc-200 hover:border-[#01163B]/40 hover:text-[#01163B]'
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Filtered Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {filteredProjects.map((project) => (
          <CaseStudyCard key={project.id} project={project} />
        ))}
      </div>
    </div>
  );
}

