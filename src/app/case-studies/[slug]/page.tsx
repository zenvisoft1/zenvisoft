import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Lightbulb,
  Quote,
  Target,
  Wrench,
} from 'lucide-react';
import { getProjectBySlug, getPublishedProjects } from '@/app/actions/projects';
import { ProjectGalleryLightbox } from '@/components/case-studies/ProjectGalleryLightbox';
import { Container } from '@/components/layout/Container';
import { FinalCta } from '@/components/services/FinalCta';
import { Reveal } from '@/components/services/Reveal';
import { getPublicSettings } from '@/lib/data/settings';
import { PROJECT_BLUR_DATA_URL } from '@/lib/image-blur';
import { isNextOptimizableImage } from '@/lib/service-icons';

interface CaseStudyDetailPageProps {
  params: Promise<{ slug: string }>;
}

function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
    'http://localhost:3000'
  );
}

export async function generateMetadata({
  params,
}: CaseStudyDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [project, settings] = await Promise.all([
    getProjectBySlug(slug),
    getPublicSettings(),
  ]);

  if (!project) {
    return {
      title: 'Case Study Not Found',
    };
  }

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/case-studies/${project.slug}`;
  const customTitle = project.seo.title?.trim();
  const metaTitle = customTitle || `${project.title} — Case Study`;
  const metaDescription =
    project.seo.description?.trim() || project.shortDescription;
  const ogImage = project.coverImage.url || settings.ogImageUrl;

  return {
    title: customTitle ? { absolute: customTitle } : metaTitle,
    description: metaDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: customTitle || `${project.title} | ${settings.companyName}`,
      description: metaDescription,
      url: canonicalUrl,
      siteName: settings.companyName,
      type: 'article',
      publishedTime: project.createdAt,
      modifiedTime: project.updatedAt,
      ...(ogImage
        ? { images: [{ url: ogImage, alt: project.title }] }
        : {}),
    },
    twitter: {
      card: ogImage ? 'summary_large_image' : 'summary',
      title: customTitle || `${project.title} | ${settings.companyName}`,
      description: metaDescription,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function CaseStudyDetailPage({
  params,
}: CaseStudyDetailPageProps) {
  const { slug } = await params;
  const [project, allPublished, settings] = await Promise.all([
    getProjectBySlug(slug),
    getPublishedProjects(),
    getPublicSettings(),
  ]);

  if (!project) {
    notFound();
  }

  const currentIdx = allPublished.findIndex((p) => p.slug === project.slug);
  const nextProject =
    allPublished.length > 1 && currentIdx !== -1
      ? allPublished[(currentIdx + 1) % allPublished.length]
      : allPublished.length > 1
        ? allPublished[0]
        : null;

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/case-studies/${project.slug}`;
  const ogImage = project.coverImage.url || settings.ogImageUrl;

  const metaItems = [
    project.clientName
      ? { label: 'Client', value: project.clientName, Icon: Building2 }
      : null,
    project.clientCountry
      ? { label: 'Country', value: project.clientCountry, Icon: Globe }
      : null,
    project.industry
      ? { label: 'Industry', value: project.industry, Icon: Briefcase }
      : null,
    project.duration
      ? { label: 'Duration', value: project.duration, Icon: Clock }
      : null,
    project.year
      ? { label: 'Year', value: String(project.year), Icon: Calendar }
      : null,
    project.myRole
      ? { label: 'Role', value: project.myRole, Icon: Wrench }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  // CreativeWork + Article JSON-LD structured data (XSS escaped with \u003c)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': ['CreativeWork', 'Article'],
    headline: project.title,
    name: project.title,
    description: project.seo.description || project.shortDescription,
    url: canonicalUrl,
    datePublished: project.createdAt,
    dateModified: project.updatedAt,
    author: {
      '@type': 'Organization',
      name: settings.companyName,
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: settings.companyName,
      url: siteUrl,
    },
    ...(ogImage ? { image: ogImage } : {}),
    ...(project.techStack.length > 0 || project.tags.length > 0
      ? { keywords: [...project.techStack, ...project.tags].join(', ') }
      : {}),
  };

  return (
    <div className="flex flex-col w-full bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      {/* 1. Hero Section */}
      <section className="pt-8 pb-14 sm:pt-12 sm:pb-16 border-b border-zinc-200/70 bg-gradient-to-b from-slate-50/80 via-white to-white">
        <Container>
          <Link
            href="/case-studies"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-600 hover:text-[#01163B] transition-colors mb-7 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>All Case Studies</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col items-start gap-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3.5 py-1 rounded-full bg-[#01163B] text-white text-xs font-bold tracking-wide">
                  {project.category}
                </span>
                {project.featured && (
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 text-xs font-semibold">
                    Featured Work
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight leading-[1.12]">
                {project.title}
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-2xl">
                {project.shortDescription}
              </p>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#01163B] hover:bg-[#092b6d] text-white text-xs sm:text-sm font-semibold shadow-md shadow-[#01163B]/20 hover:-translate-y-0.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
                >
                  <span>Visit Live Product</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden border border-zinc-200/80 shadow-xl bg-gradient-to-br from-[#01163B] via-[#092b6d] to-blue-700">
                {project.coverImage.url && (
                  <Image
                    src={project.coverImage.url}
                    alt={project.title}
                    fill
                    priority
                    placeholder="blur"
                    blurDataURL={PROJECT_BLUR_DATA_URL}
                    sizes="(max-width: 1024px) 100vw, 44vw"
                    unoptimized={!isNextOptimizableImage(project.coverImage.url)}
                    className="object-cover"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Project Meta Row */}
          {metaItems.length > 0 && (
            <dl className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-6 shadow-2xs">
              {metaItems.map(({ label, value, Icon }) => (
                <div key={label} className="space-y-1">
                  <dt className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    <Icon className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                    <span>{label}</span>
                  </dt>
                  <dd className="text-sm font-bold text-zinc-900">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </Container>
      </section>

      {/* 2. Metrics Strip */}
      {project.metrics.length > 0 && (
        <section className="py-12 bg-[#01163B] text-white">
          <Container>
            <Reveal>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
                {project.metrics.map((metric, idx) => (
                  <div
                    key={`${metric.label}-${idx}`}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6"
                  >
                    <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-sky-300">
                      {metric.value}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-blue-100/80 mt-1.5">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            </Reveal>
          </Container>
        </section>
      )}

      {/* 3. Problem / Solution / Result Sections */}
      <section className="py-16 sm:py-20 bg-white">
        <Container>
          <div className="max-w-4xl mx-auto space-y-12">
            <Reveal>
              <div className="rounded-3xl border border-zinc-200/80 bg-[#f8fafc] p-7 sm:p-10 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-600">
                  <Target className="w-4 h-4" aria-hidden="true" />
                  <span>01 — The Problem</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
                  Challenge &amp; Operational Bottleneck
                </h2>
                <p className="text-base text-zinc-700 leading-relaxed whitespace-pre-line">
                  {project.problem}
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <div className="rounded-3xl border border-zinc-200/80 bg-white p-7 sm:p-10 shadow-xs space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-600">
                  <Lightbulb className="w-4 h-4" aria-hidden="true" />
                  <span>02 — Our Solution</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
                  Architecture &amp; Engineering Execution
                </h2>
                <p className="text-base text-zinc-700 leading-relaxed whitespace-pre-line">
                  {project.solution}
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="rounded-3xl border border-emerald-200/80 bg-emerald-50/40 p-7 sm:p-10 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>03 — The Result</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
                  Launch &amp; Business Impact
                </h2>
                <p className="text-base text-zinc-700 leading-relaxed whitespace-pre-line">
                  {project.result}
                </p>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* 4. Tech Stack & Tags */}
      {(project.techStack.length > 0 || project.tags.length > 0) && (
        <section className="py-12 border-t border-zinc-200/60 bg-slate-50/70">
          <Container>
            <Reveal>
              <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                    Technology Stack
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 mt-1">
                    Tools &amp; capabilities used
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3.5 py-1.5 rounded-full bg-white border border-zinc-200 text-xs sm:text-sm font-semibold text-[#01163B] shadow-2xs"
                    >
                      {tech}
                    </span>
                  ))}
                  {project.tags
                    .filter((tag) => !project.techStack.includes(tag))
                    .map((tag) => (
                      <span
                        key={tag}
                        className="px-3.5 py-1.5 rounded-full bg-[#01163B]/[0.07] text-xs sm:text-sm font-medium text-[#01163B]"
                      >
                        {tag}
                      </span>
                    ))}
                </div>
              </div>
            </Reveal>
          </Container>
        </section>
      )}

      {/* 5. Gallery with Interactive Lightbox */}
      {project.gallery.length > 0 && (
        <section className="py-16 bg-white border-t border-zinc-200/60">
          <Container>
            <Reveal>
              <div className="max-w-5xl mx-auto space-y-8">
                <div className="text-center max-w-2xl mx-auto">
                  <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                    Product Screens
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 mt-2">
                    Visual Walkthrough
                  </h2>
                </div>

                <ProjectGalleryLightbox
                  images={project.gallery}
                  projectTitle={project.title}
                />
              </div>
            </Reveal>
          </Container>
        </section>
      )}

      {/* 6. Client Testimonial Block (Only if quote exists) */}
      {project.testimonial?.quote && (
        <section className="py-16 bg-[#f8fafc] border-t border-zinc-200/60">
          <Container>
            <Reveal>
              <figure className="max-w-3xl mx-auto rounded-3xl border border-zinc-200/80 bg-white p-8 sm:p-12 shadow-sm text-center space-y-6">
                <div className="w-12 h-12 rounded-2xl bg-[#01163B]/10 text-[#01163B] flex items-center justify-center mx-auto">
                  <Quote className="w-5 h-5" aria-hidden="true" />
                </div>
                <blockquote className="text-lg sm:text-2xl font-semibold text-zinc-900 leading-relaxed">
                  &ldquo;{project.testimonial.quote}&rdquo;
                </blockquote>
                {(project.testimonial.authorName ||
                  project.testimonial.authorRole) && (
                  <figcaption className="text-sm text-zinc-600">
                    {project.testimonial.authorName && (
                      <span className="font-bold text-zinc-900">
                        {project.testimonial.authorName}
                      </span>
                    )}
                    {project.testimonial.authorRole && (
                      <span className="text-zinc-500">
                        {project.testimonial.authorName ? ' — ' : ''}
                        {project.testimonial.authorRole}
                      </span>
                    )}
                  </figcaption>
                )}
              </figure>
            </Reveal>
          </Container>
        </section>
      )}

      {/* 7. "Start a similar project" CTA */}
      <FinalCta
        title="Start a similar project with our team"
        subtitle="Tell us about your product goals and our senior engineers will share a clear roadmap and estimate within 24 hours."
        buttonLabel="Start a similar project"
        contactHref="/contact"
        whatsAppMessage={`Hello ${settings.companyName} team, I reviewed "${project.title}" and would like to start a similar project.`}
      />

      {/* 8. "Next project" Navigation */}
      {nextProject && nextProject.slug !== project.slug && (
        <section className="pb-16 bg-white">
          <Container>
            <Link
              href={`/case-studies/${nextProject.slug}`}
              className="group max-w-5xl mx-auto rounded-3xl border border-zinc-200/80 bg-[#f8f8f9] hover:bg-white hover:border-[#01163B]/30 hover:shadow-lg p-6 sm:p-8 flex items-center justify-between gap-6 transition-all"
            >
              <div className="space-y-1.5 min-w-0">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Next Case Study
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-900 group-hover:text-[#01163B] transition-colors truncate">
                  {nextProject.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-500 line-clamp-1">
                  {nextProject.shortDescription}
                </p>
              </div>

              <span className="h-12 w-12 rounded-full border border-zinc-300 bg-white group-hover:bg-[#01163B] group-hover:border-[#01163B] group-hover:text-white text-[#01163B] flex items-center justify-center shrink-0 transition-colors">
                <ArrowRight
                  className="w-5 h-5 group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </Container>
        </section>
      )}
    </div>
  );
}
