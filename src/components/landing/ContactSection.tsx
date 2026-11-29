import React from 'react';
import { Mail, Clock } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { ContactForm } from '@/components/shared/ContactForm';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { WhatsappIcon } from '@/components/ui/SocialIcons';

export function ContactSection() {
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

            {/* Direct Contact Cards */}
            <div className="flex flex-col gap-4 mt-2">
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-[#01163B]/10 text-[#01163B] flex items-center justify-center border border-[#01163B]/20 shrink-0">
                  <Mail className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs text-zinc-400 font-medium">
                    Email us
                  </span>
                  <p className="text-sm font-bold text-zinc-900">
                    hello@zenvisoft.com
                  </p>
                </div>
              </div>

              <a
                href="https://wa.me/8801571320243"
                target="_blank"
                rel="noopener noreferrer"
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
                    +880 1571-320243
                  </p>
                </div>
              </a>

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs">
                <div className="w-12 h-12 rounded-xl bg-[#01163B]/10 text-[#01163B] flex items-center justify-center border border-[#01163B]/20 shrink-0">
                  <Clock className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-900">
                    Reply within 24 hours
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    We work across US, UK, EU &amp; Middle East time zones.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column Form */}
          <div className="lg:col-span-7 bg-white border border-zinc-200/80 rounded-3xl p-8 sm:p-10 shadow-xl relative">
            <ContactForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
