import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { WhatsappIcon } from '@/components/ui/SocialIcons';
import { getPublicSettings } from '@/lib/data/settings';
import { getWhatsAppLink } from '@/lib/whatsapp';
import { Reveal } from './Reveal';

export interface FinalCtaProps {
  title: string;
  subtitle: string;
  buttonLabel: string;
  contactHref?: string;
  whatsAppMessage?: string;
}

export async function FinalCta({
  title,
  subtitle,
  buttonLabel,
  contactHref = '/contact',
  whatsAppMessage,
}: FinalCtaProps) {
  const settings = await getPublicSettings();
  const whatsAppUrl = getWhatsAppLink(whatsAppMessage, settings.whatsappNumber);

  return (
    <section className="py-16 sm:py-20 bg-white">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#01163B] via-[#07235c] to-[#01163B] text-white p-10 sm:p-14 lg:p-16 text-center shadow-2xl shadow-[#01163B]/20">
            <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[280px] rounded-full bg-blue-500/20 blur-[120px]" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:26px_26px]" />

            <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center gap-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
                <Sparkles className="w-4 h-4 text-blue-400" aria-hidden="true" />
                <span>Start Building</span>
              </span>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white">
                {title}
              </h2>

              <p className="text-sm sm:text-base text-blue-100/85 leading-relaxed max-w-xl">
                {subtitle}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 w-full sm:w-auto pt-2">
                <Link
                  href={contactHref}
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-white text-[#01163B] hover:bg-blue-50 text-sm font-bold shadow-lg shadow-black/20 hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#01163B]"
                >
                  <span>{buttonLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>

                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Chat with ${settings.companyName} on WhatsApp (opens in a new tab)`}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-white/25 bg-white/10 hover:bg-white/15 text-white text-sm font-semibold backdrop-blur-xs transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#01163B]"
                >
                  <WhatsappIcon className="w-4 h-4 shrink-0" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
