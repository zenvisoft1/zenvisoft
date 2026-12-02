import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { getPublicSettings } from '@/lib/data/settings';
import { getWhatsAppLink } from '@/lib/whatsapp';

export async function CTASection() {
  const settings = await getPublicSettings();
  const whatsAppUrl = getWhatsAppLink(undefined, settings.whatsappNumber);

  return (
    <section className="py-20 relative overflow-hidden bg-zinc-950 text-white">
      {/* Glow Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[350px] bg-gradient-to-r from-[#01163B]/60 via-blue-900/30 to-[#01163B]/50 blur-[140px] rounded-full pointer-events-none" />

      <Container className="relative z-10">
        <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-900 border border-zinc-800 rounded-3xl p-10 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
          {/* Subtle Grid Pattern Overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          <div className="flex flex-col gap-3 text-center md:text-left max-w-2xl relative z-10">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-300 flex items-center justify-center md:justify-start gap-1.5">
              <Sparkles className="w-4 h-4 text-blue-400" /> Ready to build?
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Have an idea?{' '}
              <span className="bg-gradient-to-r from-blue-300 via-sky-200 to-blue-300 bg-clip-text text-transparent">
                Let&apos;s turn it into a product.
              </span>
            </h2>
            <p className="text-sm md:text-base text-zinc-400 leading-relaxed">
              Partner with a senior team that ships on time and builds for scale.
            </p>
          </div>

          <div className="relative z-10 shrink-0">
            <Button
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Chat with ${settings.companyName} on WhatsApp (opens in a new tab)`}
              size="lg"
              variant="gradient"
              className="shadow-xl shadow-[#01163B]/50"
            >
              <span>Book a free strategy call</span>
              <ArrowUpRight className="w-5 h-5 ml-1" />
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
