import React from 'react';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { ArrowUpRight, Sparkles } from 'lucide-react';

export function CTASection() {
  return (
    <section className="py-20 relative overflow-hidden bg-zinc-950 text-white">
      {/* Glow Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[350px] bg-gradient-to-r from-purple-600/20 via-indigo-600/20 to-pink-600/10 blur-[140px] rounded-full pointer-events-none" />

      <Container className="relative z-10">
        <div className="bg-gradient-to-r from-zinc-900 via-zinc-900/90 to-zinc-900 border border-zinc-800 rounded-3xl p-10 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
          {/* Subtle Grid Pattern Overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          <div className="flex flex-col gap-3 text-center md:text-left max-w-2xl relative z-10">
            <span className="text-xs font-bold uppercase tracking-widest text-purple-400 flex items-center justify-center md:justify-start gap-1.5">
              <Sparkles className="w-4 h-4" /> Ready to build?
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Ready to transform your{' '}
              <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                digital presence?
              </span>
            </h2>
            <p className="text-sm md:text-base text-zinc-400 leading-relaxed">
              Partner with we/dev software company today. We engineering team will bring your product vision to reality.
            </p>
          </div>

          <div className="relative z-10 shrink-0">
            <Link href="/contact">
              <Button size="lg" variant="gradient" className="shadow-xl shadow-purple-500/30">
                <span>Start a project now</span>
                <ArrowUpRight className="w-5 h-5 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
