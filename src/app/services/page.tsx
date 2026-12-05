import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Layers, Sparkles } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { FinalCta, Reveal, ServiceCard } from '@/components/services';
import { WhatsappIcon } from '@/components/ui/SocialIcons';
import { getPublishedServices } from '@/lib/data/services';
import { getPublicSettings } from '@/lib/data/settings';
import { FALLBACK_PUBLIC_SERVICES } from '@/lib/fallback-services';
import { getWhatsAppLink } from '@/lib/whatsapp';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'http://localhost:3000';

const PAGE_DESCRIPTION =
  'Senior software engineering teams building custom web platforms, mobile apps, SaaS products, AI workflows, and cloud infrastructure.';

export const metadata: Metadata = {
  title: 'Services',
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: `${siteUrl}/services`,
  },
  openGraph: {
    title: 'Services',
    description: PAGE_DESCRIPTION,
    url: `${siteUrl}/services`,
    type: 'website',
  },
};

export default async function ServicesPage() {
  const [publishedServices, settings] = await Promise.all([
    getPublishedServices(),
    getPublicSettings(),
  ]);

  const services =
    publishedServices.length > 0
      ? publishedServices
      : FALLBACK_PUBLIC_SERVICES;

  const whatsAppUrl = getWhatsAppLink(
    `Hello ${settings.companyName} team, I'd like to discuss your engineering services and book a free call.`,
    settings.whatsappNumber
  );

  return (
    <div className="flex flex-col w-full bg-white">
      {/* Page Hero */}
      <section className="relative pt-12 pb-16 sm:pt-16 sm:pb-20 overflow-hidden border-b border-zinc-200/60 bg-gradient-to-b from-slate-50/90 via-white to-white">
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[680px] h-[340px] bg-gradient-to-tr from-[#01163B]/10 via-blue-600/10 to-sky-400/10 blur-[120px] rounded-full" />

        <Container className="relative z-10">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#01163B]/[0.06] border border-[#01163B]/15 text-xs font-bold uppercase tracking-[0.2em] text-[#01163B]">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
              <span>OUR SERVICES</span>
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-zinc-900 tracking-tight leading-[1.1]">
              Engineering solutions built to scale your business
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 max-w-2xl leading-relaxed">
              From product architecture and UI/UX design to full-stack engineering and cloud automation, one senior team owns delivery end to end.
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

      {/* Services Grid or Empty State */}
      <section className="py-16 sm:py-24">
        <Container>
          {services.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {services.map((service, idx) => (
                <Reveal key={service.id} delay={Math.min((idx % 3) * 0.06, 0.18)}>
                  <ServiceCard service={service} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="max-w-xl mx-auto rounded-3xl border border-zinc-200/80 bg-zinc-50/70 p-12 sm:p-16 text-center flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#01163B]/10 border border-[#01163B]/15 text-[#01163B] flex items-center justify-center">
                <Layers className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900">
                Services are coming soon.
              </h2>
              <p className="text-sm text-zinc-600 max-w-md leading-relaxed">
                We are updating our service catalog. Reach out directly to discuss your idea with our engineering team.
              </p>
              <Link
                href="/contact"
                className="mt-2 inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#01163B] text-white text-xs sm:text-sm font-semibold hover:bg-[#092b6d] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
              >
                <span>Get a Free Estimate</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </Container>
      </section>

      {/* Bottom CTA Band */}
      <FinalCta
        title="Ready to turn your idea into production software?"
        subtitle="Share your goals with our senior engineers and receive a tailored technical scope and estimate within 24 hours."
        buttonLabel="Get a Free Estimate"
        contactHref="/contact"
      />
    </div>
  );
}
