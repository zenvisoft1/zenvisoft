import React from 'react';
import type { Metadata } from 'next';
import { Sparkles } from 'lucide-react';
import { getPublishedProjects } from '@/app/actions/projects';
import { CaseStudiesGrid } from '@/components/case-studies/CaseStudiesGrid';
import { Container } from '@/components/layout/Container';
import { FinalCta } from '@/components/services/FinalCta';
import { getPublicSettings } from '@/lib/data/settings';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'http://localhost:3000';

const PAGE_DESCRIPTION =
  'Explore software engineering case studies by Zenvisoft—real SaaS platforms, mobile apps, and AI workflows with measurable business results.';

export const metadata: Metadata = {
  title: 'Case Studies',
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: `${siteUrl}/case-studies`,
  },
  openGraph: {
    title: 'Case Studies',
    description: PAGE_DESCRIPTION,
    url: `${siteUrl}/case-studies`,
    type: 'website',
  },
};

export default async function CaseStudiesPage() {
  const [projects, settings] = await Promise.all([
    getPublishedProjects(),
    getPublicSettings(),
  ]);

  return (
    <div className="flex flex-col w-full bg-white">
      {/* Page Hero */}
      <section className="relative pt-12 pb-14 sm:pt-16 sm:pb-16 overflow-hidden border-b border-zinc-200/60 bg-gradient-to-b from-slate-50/90 via-white to-white">
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[680px] h-[340px] bg-gradient-to-tr from-[#01163B]/10 via-blue-600/10 to-sky-400/10 blur-[120px] rounded-full" />

        <Container className="relative z-10">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#01163B]/[0.06] border border-[#01163B]/15 text-xs font-bold uppercase tracking-[0.2em] text-[#01163B]">
              <Sparkles
                className="w-3.5 h-3.5 text-blue-600"
                aria-hidden="true"
              />
              <span>CASE STUDIES</span>
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-zinc-900 tracking-tight leading-[1.1]">
              Real products. Measurable results.
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 max-w-2xl leading-relaxed">
              Deep dives into how {settings.companyName} partners with ambitious product teams to ship scalable software and tangible business outcomes.
            </p>
          </div>
        </Container>
      </section>

      {/* Filterable Grid */}
      <section className="py-16 sm:py-20">
        <Container>
          <CaseStudiesGrid projects={projects} />
        </Container>
      </section>

      {/* Bottom CTA */}
      <FinalCta
        title="Ready to build your next case study?"
        subtitle="Share your goals with our senior engineers and get a tailored technical roadmap and estimate within 24 hours."
        buttonLabel="Start a Similar Project"
        contactHref="/contact"
      />
    </div>
  );
}

