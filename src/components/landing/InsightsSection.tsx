import React from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Code2,
  GitBranch,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';

export function InsightsSection() {
  return (
    <section className="py-24 bg-white relative">
      <Container>
        <div className="flex flex-col gap-20">
          {/* Highlight Block 1: Vision */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="flex flex-col gap-6">
              <Badge variant="glow" className="w-fit">
                <Sparkles className="w-3.5 h-3.5 text-[#01163B]" /> Our Vision
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 leading-tight">
                We bridge the gap between{' '}
                <span className="bg-gradient-to-r from-[#01163B] to-blue-600 bg-clip-text text-transparent">
                  complex technology
                </span>{' '}
                and business goals.
              </h2>
              <p className="text-base text-zinc-600 leading-relaxed">
                Modern software products demand more than standard coding. They require deep strategic foresight, clean design systems, and enterprise-grade reliability.
              </p>

              <div className="flex flex-col gap-3 pt-2">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#01163B] shrink-0 mt-0.5" />
                  <p className="text-sm text-zinc-700 font-medium">
                    Clean, modular Next.js and Node.js architecture built for long-term growth.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#01163B] shrink-0 mt-0.5" />
                  <p className="text-sm text-zinc-700 font-medium">
                    Strict accessibility, SEO, and security standards on every release.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#01163B] shrink-0 mt-0.5" />
                  <p className="text-sm text-zinc-700 font-medium">
                    Transparent communication through shared repositories and sprint demos.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Visual Image */}
            <div className="relative h-[400px] rounded-3xl overflow-hidden border border-zinc-200 shadow-xl group">
              <Image
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
                alt="Engineering Collaboration"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/20 to-transparent flex items-end p-8">
                <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-zinc-200/60 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#01163B] text-white flex items-center justify-center font-bold">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900">
                      Resilient Cloud Architecture
                    </h4>
                    <p className="text-xs text-zinc-500">
                      Automated CI/CD &amp; observability
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Highlight Block 2: Client-Centric */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center lg:flex-row-reverse">
            {/* Left Visual Image */}
            <div className="relative h-[400px] rounded-3xl overflow-hidden border border-zinc-200 shadow-xl group order-2 lg:order-1">
              <Image
                src="https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80"
                alt="Design & Development System"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/20 to-transparent flex items-end p-8">
                <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-zinc-200/60 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#01163B] text-white flex items-center justify-center font-bold">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900">
                      Iterative Delivery Cadence
                    </h4>
                    <p className="text-xs text-zinc-500">
                      Weekly sprint milestones &amp; live demos
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content */}
            <div className="flex flex-col gap-6 order-1 lg:order-2">
              <Badge variant="glow" className="w-fit">
                <Sparkles className="w-3.5 h-3.5 text-[#01163B]" /> Client Experience
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 leading-tight">
                Your growth is{' '}
                <span className="bg-gradient-to-r from-[#01163B] to-blue-600 bg-clip-text text-transparent">
                  how we measure success.
                </span>
              </h2>
              <p className="text-base text-zinc-600 leading-relaxed">
                We measure our success by the growth of your product. From early startup validation to high-scale enterprise operations, we remain committed to engineering excellence.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 flex flex-col gap-2">
                  <Code2 className="w-5 h-5 text-[#01163B]" aria-hidden="true" />
                  <p className="text-xs font-bold text-zinc-900">
                    Direct Senior Access
                  </p>
                  <p className="text-xs text-zinc-500 leading-snug">
                    Work directly with principal engineers
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 flex flex-col gap-2">
                  <GitBranch className="w-5 h-5 text-[#01163B]" aria-hidden="true" />
                  <p className="text-xs font-bold text-zinc-900">
                    Weekly Sprint Demos
                  </p>
                  <p className="text-xs text-zinc-500 leading-snug">
                    Shared Git repos &amp; staging previews
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-zinc-200/80 flex flex-col gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#01163B]" aria-hidden="true" />
                  <p className="text-xs font-bold text-zinc-900">
                    Full IP Ownership
                  </p>
                  <p className="text-xs text-zinc-500 leading-snug">
                    100% source code &amp; infra handoff
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
