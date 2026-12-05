import React from 'react';
import Link from 'next/link';
import { ArrowRight, FolderKanban } from 'lucide-react';
import { getPublishedProjects } from '@/app/actions/projects';
import { CaseStudyCard } from '@/components/case-studies/CaseStudyCard';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';

export async function ProjectsSection() {
  const projects = (await getPublishedProjects()).slice(0, 6);

  return (
    <section className="py-24 bg-white relative">
      <Container>
        {/* Section Top Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-16">
          <div className="flex flex-col gap-4 max-w-2xl">
            <Badge
              variant="outline"
              className="w-fit border-[#01163B] text-[#01163B]"
            >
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
            href="/case-studies"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-zinc-800 border border-zinc-200 bg-white hover:bg-zinc-50 hover:border-[#01163B]/40 transition-colors shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
          >
            <span>See all</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* 3-Column Projects Grid or Clean Empty State */}
        {projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <CaseStudyCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-zinc-200/80 bg-[#f8f8f9] p-10 sm:p-14 text-center flex flex-col items-center gap-4 max-w-2xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-[#01163B]/10 border border-[#01163B]/15 text-[#01163B] flex items-center justify-center">
              <FolderKanban className="w-6 h-6" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold text-zinc-900">
              Case studies are coming soon
            </h3>
            <p className="text-sm text-zinc-600 max-w-md leading-relaxed">
              We are currently preparing detailed engineering breakdowns of our recent client builds. Reach out directly to walk through relevant work.
            </p>
            <Link
              href="/contact"
              className="mt-1 inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#01163B] text-white text-xs sm:text-sm font-semibold hover:bg-[#092b6d] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
            >
              <span>Request relevant work samples</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </Container>
    </section>
  );
}
