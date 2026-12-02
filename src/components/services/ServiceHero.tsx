import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { WhatsappIcon } from '@/components/ui/SocialIcons';
import type { PublicServiceDTO } from '@/lib/data/services';
import { getPublicSettings } from '@/lib/data/settings';
import {
  isNextOptimizableImage,
  resolveServiceIcon,
} from '@/lib/service-icons';
import { getWhatsAppLink } from '@/lib/whatsapp';

export interface ServiceHeroProps {
  service: PublicServiceDTO;
}

export async function ServiceHero({ service }: ServiceHeroProps) {
  const settings = await getPublicSettings();
  const Icon = resolveServiceIcon(service.icon);
  const heading = service.hero.title || service.title;
  const subtitle = service.hero.subtitle || service.shortDescription;
  const ctaLabel = service.hero.ctaLabel || 'Get a Free Estimate';
  const heroImageUrl = service.hero.image.url || service.cardImage.url;
  const clientsSatisfiedText = service.hero.clientsSatisfiedText?.trim();

  const whatsAppHref = getWhatsAppLink(
    `Hello ${settings.companyName} team, I'd like to discuss ${service.title} and book a free call.`,
    settings.whatsappNumber
  );

  return (
    <section className="pt-6 pb-16 sm:pt-8 sm:pb-20">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#01163B] via-[#07235c] to-[#0d388a] text-white p-8 sm:p-12 lg:p-16 shadow-2xl shadow-[#01163B]/20">
          {/* Decorative Ambient Glow & Subtle Grid */}
          <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-500/25 blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 w-80 h-80 rounded-full bg-sky-400/15 blur-[100px]" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:28px_28px]" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & Actions */}
            <div className="lg:col-span-7 flex flex-col items-start gap-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-xs text-xs font-semibold tracking-wider uppercase text-blue-200">
                <Icon className="w-3.5 h-3.5 text-blue-300" aria-hidden="true" />
                <span>{service.title}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
                {heading}
              </h1>

              <p className="text-base sm:text-lg text-blue-100/85 leading-relaxed max-w-2xl">
                {subtitle}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto pt-1">
                <Link
                  href={`/contact?service=${encodeURIComponent(service.slug)}`}
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-white text-[#01163B] hover:bg-blue-50 text-sm font-bold shadow-lg shadow-black/20 hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#01163B]"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>

                <a
                  href={whatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Chat about ${service.title} on WhatsApp (opens in a new tab)`}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-white/25 bg-white/10 hover:bg-white/15 text-white text-sm font-semibold backdrop-blur-xs transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#01163B]"
                >
                  <WhatsappIcon className="w-4 h-4 shrink-0" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              {clientsSatisfiedText && (
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-blue-200/90 pt-1">
                  <CheckCircle2
                    className="w-4 h-4 text-sky-300 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{clientsSatisfiedText}</span>
                </div>
              )}
            </div>

            {/* Right Priority Visual */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-white/15 bg-[#020d24]/60 shadow-2xl">
                {heroImageUrl ? (
                  <Image
                    src={heroImageUrl}
                    alt={service.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 44vw"
                    unoptimized={!isNextOptimizableImage(heroImageUrl)}
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#061e4d] via-[#0c327a] to-blue-600/40 flex flex-col items-center justify-center p-8 text-center gap-4">
                    <div className="w-20 h-20 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-xl">
                      <Icon className="w-10 h-10" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-blue-200/80">
                      {settings.companyName} Engineering
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
