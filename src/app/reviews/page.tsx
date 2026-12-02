import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MessageSquareQuote, Sparkles } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { TestimonialsSection } from '@/components/reviews/TestimonialsSection';
import { FinalCta } from '@/components/services/FinalCta';
import { WhatsappIcon } from '@/components/ui/SocialIcons';
import { getVisibleReviews } from '@/lib/data/reviews';
import { getPublicSettings } from '@/lib/data/settings';
import { getWhatsAppLink } from '@/lib/whatsapp';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'http://localhost:3000';

const PAGE_DESCRIPTION =
  'Read verified reviews from international founders, CTOs, and product teams who built software with Zenvisoft.';

export const metadata: Metadata = {
  title: 'Client Reviews',
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: `${siteUrl}/reviews`,
  },
  openGraph: {
    title: 'Client Reviews',
    description: PAGE_DESCRIPTION,
    url: `${siteUrl}/reviews`,
    type: 'website',
  },
};

export default async function ReviewsPage() {
  const [reviews, settings] = await Promise.all([
    getVisibleReviews(),
    getPublicSettings(),
  ]);

  const whatsAppUrl = getWhatsAppLink(
    `Hello ${settings.companyName} team, I'd like to discuss an idea and get a free estimate.`,
    settings.whatsappNumber
  );

  // Note: Self-serving Review / AggregateRating JSON-LD is intentionally omitted per Google Search guidelines.
  return (
    <div className="flex flex-col w-full bg-white">
      {/* Page Hero */}
      <section className="relative pt-12 pb-16 sm:pt-16 sm:pb-20 overflow-hidden border-b border-zinc-200/60 bg-gradient-to-b from-slate-50/90 via-white to-white">
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[680px] h-[340px] bg-gradient-to-tr from-[#01163B]/10 via-blue-600/10 to-sky-400/10 blur-[120px] rounded-full" />

        <Container className="relative z-10">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#01163B]/[0.06] border border-[#01163B]/15 text-xs font-bold uppercase tracking-[0.2em] text-[#01163B]">
              <Sparkles
                className="w-3.5 h-3.5 text-blue-600"
                aria-hidden="true"
              />
              <span>CLIENT STORIES</span>
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-zinc-900 tracking-tight leading-[1.1]">
              Trusted by teams around the world
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 max-w-2xl leading-relaxed">
              Every partnership is built on transparent weekly milestones, clean code, and measurable business outcomes.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 w-full sm:w-auto pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white text-sm font-semibold shadow-md shadow-[#01163B]/20 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
              >
                <span>Get a Free Estimate</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>

              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat with ${settings.companyName} on WhatsApp (opens in a new tab)`}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-zinc-300 bg-white hover:border-[#01163B] hover:bg-[#01163B]/[0.03] text-[#01163B] text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
              >
                <WhatsappIcon className="w-4 h-4 shrink-0" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </Container>
      </section>

      {reviews.length > 0 ? (
        <TestimonialsSection reviews={reviews} variant="grid" />
      ) : (
        <section className="py-20">
          <Container>
            <div className="max-w-xl mx-auto rounded-3xl border border-zinc-200/80 bg-zinc-50/70 p-12 text-center flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#01163B]/10 border border-[#01163B]/15 text-[#01163B] flex items-center justify-center">
                <MessageSquareQuote className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-zinc-900">
                Client reviews are coming soon
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Want references from recent client engagements? Reach out to our engineering team directly.
              </p>
              <Link
                href="/contact"
                className="mt-1 inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#01163B] text-white text-xs sm:text-sm font-semibold hover:bg-[#092b6d] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
              >
                <span>Get a Free Estimate</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </Container>
        </section>
      )}

      {/* Bottom CTA */}
      <FinalCta
        title="Ready to build your next digital product?"
        subtitle="Share your requirements and receive a scoped technical roadmap and estimate within 24 hours."
        buttonLabel="Get a Free Estimate"
        contactHref="/contact"
      />
    </div>
  );
}
