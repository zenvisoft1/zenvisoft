import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Sparkles, Users } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { FinalCta } from '@/components/services/FinalCta';
import { TeamSection } from '@/components/team/TeamSection';
import { getVisibleTeam } from '@/lib/data/team';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
  'http://localhost:3000';

const PAGE_DESCRIPTION =
  'Meet the senior engineers, architects, and product designers behind Zenvisoft.';

export const metadata: Metadata = {
  title: 'Our Team | Zenvisoft',
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: `${siteUrl}/team`,
  },
  openGraph: {
    title: 'Our Team | Zenvisoft',
    description: PAGE_DESCRIPTION,
    url: `${siteUrl}/team`,
    siteName: 'Zenvisoft',
    type: 'website',
  },
};

export default async function TeamPage() {
  const members = await getVisibleTeam();

  return (
    <div className="flex flex-col w-full bg-white">
      {/* Page Hero (provides single h1 when TeamSection uses h2 or when empty) */}
      <section className="relative pt-12 pb-14 sm:pt-16 sm:pb-16 overflow-hidden border-b border-zinc-200/60 bg-gradient-to-b from-slate-50/90 via-white to-white">
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[640px] h-[300px] bg-gradient-to-tr from-[#01163B]/10 via-blue-600/10 to-sky-400/10 blur-[120px] rounded-full" />

        <Container className="relative z-10">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center gap-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#01163B]/[0.06] border border-[#01163B]/15 text-xs font-bold uppercase tracking-[0.2em] text-[#01163B]">
              <Sparkles
                className="w-3.5 h-3.5 text-blue-600"
                aria-hidden="true"
              />
              <span>OUR PEOPLE</span>
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-zinc-900 tracking-tight leading-[1.1]">
              Engineers &amp; designers who care about the craft
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 max-w-2xl leading-relaxed">
              We keep our squads senior, autonomous, and directly connected to the founders and product leaders we build with.
            </p>
          </div>
        </Container>
      </section>

      {members.length > 0 ? (
        <TeamSection showFilter headingAs="h2" />
      ) : (
        <section className="py-20">
          <Container>
            <div className="max-w-xl mx-auto rounded-3xl border border-zinc-200/80 bg-zinc-50/70 p-12 text-center flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#01163B]/10 border border-[#01163B]/15 text-[#01163B] flex items-center justify-center">
                <Users className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-zinc-900">
                Team profiles coming soon
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Want to collaborate directly with our engineering leadership? Reach out for a free strategy call.
              </p>
              <Link
                href="/contact"
                className="mt-1 inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#01163B] text-white text-xs sm:text-sm font-semibold hover:bg-[#092b6d] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
              >
                <span>Contact Our Team</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </Container>
        </section>
      )}

      {/* Bottom CTA */}
      <FinalCta
        title="Ready to work with our senior engineering team?"
        subtitle="Tell us what you are building and get a clear architecture plan and estimate within 24 hours."
        buttonLabel="Get a Free Estimate"
        contactHref="/contact"
      />
    </div>
  );
}

