import React from 'react';
import Image from 'next/image';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ArrowUpRight, Play, Star, Sparkles } from 'lucide-react';
import { getWhatsAppLink } from '@/lib/whatsapp';

export function HeroSection() {
  return (
    <section className="relative pt-12 pb-24 md:pt-20 md:pb-32 overflow-hidden">
      {/* Background Subtle Gradient Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-tr from-[#01163B]/15 via-blue-900/10 to-sky-500/10 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-10 left-10 w-72 h-72 bg-[#01163B]/10 blur-[90px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-20 right-10 w-80 h-80 bg-blue-700/10 blur-[100px] rounded-full pointer-events-none -z-10" />

      <Container>
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto gap-8">
          {/* Badge */}
          <Badge variant="glow" className="animate-fade-in">
            <Sparkles className="w-3.5 h-3.5 text-[#01163B]" />
            Software Agency
          </Badge>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-zinc-900 tracking-tight leading-[1.08]">
            Ship production-grade{' '}
            <span className="bg-gradient-to-r from-[#01163B] via-[#0d347c] to-blue-600 bg-clip-text text-transparent underline decoration-[#01163B]/30 decoration-wavy underline-offset-8">
              SaaS and AI products
            </span>{' '}
            in weeks, not quarters.
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-zinc-600 font-normal leading-relaxed max-w-2xl">
            Senior engineers who own architecture, design systems, and DevOps end to end, so your team ships faster without extra hiring.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto pt-2">
            <Button
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Zenvisoft on WhatsApp (opens in a new tab)"
              size="lg"
              variant="gradient"
              className="w-full sm:w-auto"
            >
              <span>Book a free 30-min strategy call</span>
              <ArrowUpRight className="w-5 h-5 ml-1" />
            </Button>

            <Button href="/services" size="lg" variant="outline" className="w-full sm:w-auto">
              <Play className="w-4 h-4 text-[#01163B] fill-[#01163B]/20" />
              <span>Explore services</span>
            </Button>
          </div>

          {/* Social Proof / Avatars Bar */}
          <div className="pt-8 flex flex-col sm:flex-row items-center gap-4 border-t border-zinc-200/80 mt-4">
            {/* Overlapping Avatars */}
            <div className="flex -space-x-3 items-center">
              <Image
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80"
                alt="Client founder portrait"
                width={40}
                height={40}
                sizes="40px"
                className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-xs"
              />
              <Image
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80"
                alt="Client CTO portrait"
                width={40}
                height={40}
                sizes="40px"
                className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-xs"
              />
              <Image
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&h=120&q=80"
                alt="Client product lead portrait"
                width={40}
                height={40}
                sizes="40px"
                className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-xs"
              />
              <Image
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80"
                alt="Client engineering VP portrait"
                width={40}
                height={40}
                sizes="40px"
                className="w-10 h-10 rounded-full border-2 border-white object-cover shadow-xs"
              />
              <div className="w-10 h-10 rounded-full bg-[#01163B] text-white text-[11px] font-bold flex items-center justify-center border-2 border-white">
                30+
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-start text-left">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
                <span className="text-xs font-bold text-zinc-900 ml-1.5">5.0 / 5.0</span>
              </div>
              <span className="text-xs text-zinc-500">
                Trusted by 30+ startups and growing teams worldwide
              </span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
