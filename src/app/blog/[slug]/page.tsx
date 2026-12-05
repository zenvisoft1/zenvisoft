import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { FinalCta } from '@/components/services/FinalCta';
import {
  getAllBlogArticles,
  getBlogArticleBySlug,
  getRelatedBlogArticles,
} from '@/data/blog';
import { getPublicSettings } from '@/lib/data/settings';
import { isNextOptimizableImage } from '@/lib/service-icons';

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

function formatDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return DATE_FORMATTER.format(parsed);
}

function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
    'http://localhost:3000'
  );
}

export async function generateStaticParams() {
  return getAllBlogArticles().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const [article, settings] = await Promise.all([
    Promise.resolve(getBlogArticleBySlug(slug)),
    getPublicSettings(),
  ]);

  if (!article) {
    return { title: 'Article Not Found' };
  }

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/blog/${article.slug}`;

  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${article.title} | ${settings.companyName}`,
      description: article.excerpt,
      url: canonicalUrl,
      siteName: settings.companyName,
      type: 'article',
      publishedTime: article.publishedAt,
      ...(article.coverImageUrl
        ? { images: [{ url: article.coverImageUrl, alt: article.title }] }
        : {}),
    },
  };
}

export default async function BlogArticlePage({
  params,
}: BlogArticlePageProps) {
  const { slug } = await params;
  const article = getBlogArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const [relatedArticles, settings] = await Promise.all([
    Promise.resolve(getRelatedBlogArticles(article.slug, 2)),
    getPublicSettings(),
  ]);

  const siteUrl = getSiteUrl();
  const canonicalUrl = `${siteUrl}/blog/${article.slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    url: canonicalUrl,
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
    ...(article.coverImageUrl ? { image: article.coverImageUrl } : {}),
  };

  return (
    <div className="flex flex-col w-full bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      {/* Article Header */}
      <article className="py-12 sm:py-16">
        <Container>
          <div className="max-w-3xl mx-auto">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-zinc-600 hover:text-[#01163B] transition-colors mb-8 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to all articles</span>
            </Link>

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-zinc-500 mb-4">
              <span className="px-3 py-1 rounded-full bg-[#01163B]/[0.06] text-[#01163B] border border-[#01163B]/15">
                {article.category}
              </span>
              <time dateTime={article.publishedAt}>
                {formatDate(article.publishedAt)}
              </time>
              <span aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {article.readTime}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight leading-[1.14]">
              {article.title}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-zinc-600 leading-relaxed">
              {article.excerpt}
            </p>

            <div className="mt-6 pt-5 border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
              <div>
                <span className="font-bold text-zinc-900">
                  {article.authorName}
                </span>
                <span className="text-zinc-500"> — {article.authorRole}</span>
              </div>

              <Link
                href={`/services/${article.relatedServiceSlug}`}
                className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:text-[#01163B] transition-colors"
              >
                <span>Related: {article.relatedServiceLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            {/* Cover Visual */}
            {article.coverImageUrl && (
              <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-zinc-200/80 shadow-md mt-8 bg-slate-100">
                <Image
                  src={article.coverImageUrl}
                  alt={article.title}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 768px"
                  unoptimized={!isNextOptimizableImage(article.coverImageUrl)}
                  className="object-cover"
                />
              </div>
            )}

            {/* Article Body Sections */}
            <div className="mt-10 space-y-10">
              {article.sections.map((section) => (
                <section key={section.heading} className="space-y-4">
                  <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">
                    {section.heading}
                  </h2>

                  {section.paragraphs.map((paragraph, pIdx) => (
                    <p
                      key={pIdx}
                      className="text-base text-zinc-700 leading-relaxed"
                    >
                      {paragraph}
                    </p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2.5 pt-1">
                      {section.bullets.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2.5 text-sm sm:text-base text-zinc-700"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-[#01163B] shrink-0 mt-1"
                            aria-hidden="true"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.codeSnippet && (
                    <div className="rounded-2xl border border-slate-800 bg-[#020817] p-4 sm:p-5 overflow-x-auto">
                      <div className="text-[11px] font-mono text-sky-300 border-b border-white/10 pb-2 mb-3">
                        {section.codeSnippet.filename}
                      </div>
                      <pre className="text-xs sm:text-[13px] font-mono leading-relaxed text-slate-200">
                        <code>{section.codeSnippet.code}</code>
                      </pre>
                    </div>
                  )}
                </section>
              ))}
            </div>
          </div>
        </Container>
      </article>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="py-14 bg-[#f8fafc] border-t border-zinc-200/70">
          <Container>
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between gap-4 mb-8">
                <h2 className="text-2xl font-bold text-zinc-900">
                  More from our blog
                </h2>
                <Link
                  href="/blog"
                  className="text-xs sm:text-sm font-semibold text-[#01163B] hover:text-blue-600 inline-flex items-center gap-1"
                >
                  <span>All articles</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/blog/${rel.slug}`}
                    className="group rounded-2xl border border-zinc-200/80 bg-white p-6 flex flex-col justify-between gap-4 hover:shadow-lg hover:border-[#01163B]/25 transition-all"
                  >
                    <div className="space-y-2">
                      <span className="inline-block text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                        {rel.category}
                      </span>
                      <h3 className="text-lg font-bold text-zinc-900 group-hover:text-[#01163B] transition-colors">
                        {rel.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-600 line-clamp-2">
                        {rel.excerpt}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#01163B]">
                      <span>Read article</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* Connected CTA to Related Service / Contact */}
      <FinalCta
        title={`Need help with ${article.relatedServiceLabel}?`}
        subtitle="Share your goals with our senior engineers and get a scoped technical roadmap and estimate within 24 hours."
        buttonLabel="Get a Free Estimate"
        contactHref={`/contact?service=${encodeURIComponent(article.relatedServiceSlug)}`}
        whatsAppMessage={`Hello ${settings.companyName} team, I read "${article.title}" and would like to discuss ${article.relatedServiceLabel}.`}
      />
    </div>
  );
}

