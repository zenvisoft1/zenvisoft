import React from 'react';
import { Clock, Mail, Phone, Shield } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { ContactForm } from '@/components/shared/ContactForm';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { WhatsappIcon } from '@/components/ui/SocialIcons';
import { getPublishedServices } from '@/lib/data/services';
import { getPublicSettings } from '@/lib/data/settings';
import {
  FALLBACK_PUBLIC_SERVICES,
  matchServiceOptionBySlug,
} from '@/lib/fallback-services';
import { createFormStartToken } from '@/lib/spam-guard';
import { formatWhatsAppDisplay, getWhatsAppLink } from '@/lib/whatsapp';

const OTHER_SERVICE_OPTION = 'Other / Not sure yet';

export interface ContactSectionProps {
  selectedServiceSlug?: string;
}

export async function ContactSection({
  selectedServiceSlug,
}: ContactSectionProps = {}) {
  const [settings, publishedServices] = await Promise.all([
    getPublicSettings(),
    getPublishedServices(),
  ]);

  const whatsAppUrl = getWhatsAppLink(undefined, settings.whatsappNumber);
  const formattedPhone =
    settings.phoneDisplay || formatWhatsAppDisplay(settings.whatsappNumber);
  const hasWhatsAppNumber = Boolean(settings.whatsappNumber);
  const showPhoneOrWhatsAppCard = Boolean(hasWhatsAppNumber || formattedPhone);

  const activeServices =
    publishedServices.length > 0
      ? publishedServices
      : FALLBACK_PUBLIC_SERVICES;

  const serviceOptions = [
    ...activeServices
      .map((s) => s.title)
      .filter((title) => title && title !== OTHER_SERVICE_OPTION),
    OTHER_SERVICE_OPTION,
  ];

  const normalizedSlug = selectedServiceSlug?.trim().toLowerCase();
  const matchedServiceTitle = normalizedSlug
    ? activeServices.find((s) => s.slug === normalizedSlug)?.title ||
      matchServiceOptionBySlug(normalizedSlug, serviceOptions)
    : '';

  let initialFormToken = '';
  try {
    initialFormToken = createFormStartToken();
  } catch {
    // Client refreshes on mount if env secret missing during offline build
  }

  return (
    <section id="contact" className="py-24 bg-zinc-50 relative">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column Text Info */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <SectionHeader
              align="left"
              badge="Get in touch"
              title="Tell us what you're"
              gradientText="building."
              subtitle="Share a few details and we'll reply within 24 hours with a scoped plan and estimate."
            />

            {/* Direct Contact Cards (cards with empty data are hidden automatically) */}
            <div className="flex flex-col gap-4 mt-2">
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  aria-label={`Email ${settings.companyName} at ${settings.email}`}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs hover:border-[#01163B]/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]/30"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#01163B]/10 text-[#01163B] flex items-center justify-center border border-[#01163B]/20 shrink-0">
                    <Mail className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="text-xs text-zinc-400 font-medium">
                      Email us
                    </span>
                    <p className="text-sm font-bold text-zinc-900">
                      {settings.email}
                    </p>
                  </div>
                </a>
              )}

              {showPhoneOrWhatsAppCard &&
                (hasWhatsAppNumber ? (
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Chat with ${settings.companyName} on WhatsApp (opens in a new tab)`}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs hover:border-[#01163B]/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]/30"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#01163B]/10 text-[#01163B] flex items-center justify-center border border-[#01163B]/20 shrink-0">
                      <WhatsappIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-zinc-400 font-medium">
                        WhatsApp / International
                      </span>
                      <p className="text-sm font-bold text-zinc-900">
                        {formattedPhone ||
                          'Chat directly with our engineering team'}
                      </p>
                      {formattedPhone && (
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Chat directly with our engineering team
                        </p>
                      )}
                    </div>
                  </a>
                ) : (
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
                    <div className="w-12 h-12 rounded-xl bg-[#01163B]/10 text-[#01163B] flex items-center justify-center border border-[#01163B]/20 shrink-0">
                      <Phone className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="text-xs text-zinc-400 font-medium">
                        Phone
                      </span>
                      <p className="text-sm font-bold text-zinc-900">
                        {formattedPhone}
                      </p>
                    </div>
                  </div>
                ))}

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-[#01163B]/10 text-[#01163B] flex items-center justify-center border border-[#01163B]/20 shrink-0">
                  <Clock className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-900">
                    Reply within 24 hours
                  </p>
                  {settings.businessHours && (
                    <p className="text-xs text-zinc-600 font-medium mt-0.5">
                      {settings.businessHours}
                    </p>
                  )}
                  {settings.timezoneNote && (
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {settings.timezoneNote}
                    </p>
                  )}
                </div>
              </div>

              {/* What happens next card */}
              <div className="rounded-2xl bg-white border border-zinc-200/80 p-5 shadow-2xs space-y-4">
                <h3 className="text-sm font-bold text-zinc-900">
                  What happens next
                </h3>

                <ol className="space-y-3.5">
                  <li className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full bg-[#01163B]/10 text-[#01163B] border border-[#01163B]/20 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                    >
                      1
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 leading-snug">
                        We review your request
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Within 24 hours
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full bg-[#01163B]/10 text-[#01163B] border border-[#01163B]/20 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                    >
                      2
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 leading-snug">
                        Free discovery call
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Goals, scope and timeline
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="w-6 h-6 rounded-full bg-[#01163B]/10 text-[#01163B] border border-[#01163B]/20 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                    >
                      3
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 leading-snug">
                        Scoped proposal and estimate
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Clear plan and pricing
                      </p>
                    </div>
                  </li>
                </ol>

                <div className="pt-3 border-t border-zinc-100 flex items-center gap-2 text-xs text-zinc-600">
                  <Shield
                    className="w-4 h-4 text-[#01163B] shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Your information is confidential. NDA available on request.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column Form */}
          <div className="lg:col-span-7 bg-white border border-zinc-200/80 rounded-3xl p-8 sm:p-10 shadow-xl relative">
            <ContactForm
              serviceOptions={serviceOptions}
              initialService={matchedServiceTitle}
              initialFormToken={initialFormToken}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
