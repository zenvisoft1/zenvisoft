import React from 'react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { CheckCircle2, ShieldAlert, Cpu, Sparkles, TrendingUp, Zap } from 'lucide-react';

export function InsightsSection() {
  return (
    <section className="py-24 bg-white relative">
      <Container>
        <div className="flex flex-col gap-20">
          {/* Highlight Block 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="flex flex-col gap-6">
              <Badge variant="glow" className="w-fit">
                <Sparkles className="w-3.5 h-3.5" /> Our Vision
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 leading-tight">
                To bridge the gap between{' '}
                <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  complex tech
                </span>{' '}
                and business vision.
              </h2>
              <p className="text-base text-zinc-600 leading-relaxed">
                Modern software products demand more than standard coding. They require deep strategic foresight, modern UI design standards, and enterprise-grade reliability.
              </p>

              <div className="flex flex-col gap-3 pt-2">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-zinc-700 font-medium">
                    Clean, modular Next.js & Node.js architecture engineered for future scale.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-zinc-700 font-medium">
                    Strict adherence to accessibility, SEO best practices, and security audits.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-zinc-700 font-medium">
                    Transparent communication through real-time code repositories & sprint Demos.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Visual Image */}
            <div className="relative rounded-3xl overflow-hidden border border-zinc-200 shadow-xl group">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80"
                alt="Engineering Collaboration"
                className="w-full h-[400px] object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/20 to-transparent flex items-end p-8">
                <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-zinc-200/60 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold">
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900">99.9% Uptime Guarantee</h4>
                    <p className="text-xs text-zinc-500">Battle-tested cloud deployments</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Highlight Block 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center lg:flex-row-reverse">
            {/* Left Visual Image */}
            <div className="relative rounded-3xl overflow-hidden border border-zinc-200 shadow-xl group order-2 lg:order-1">
              <img
                src="https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80"
                alt="Design & Development System"
                className="w-full h-[400px] object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/20 to-transparent flex items-end p-8">
                <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-zinc-200/60 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900">Fast Time-To-Market</h4>
                    <p className="text-xs text-zinc-500">Average 4 to 8 week MVP delivery</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content */}
            <div className="flex flex-col gap-6 order-1 lg:order-2">
              <Badge variant="glow" className="w-fit">
                <Sparkles className="w-3.5 h-3.5" /> Client Experience
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 leading-tight">
                A client-centric approach that delivers{' '}
                <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  real, scalable outcomes.
                </span>
              </h2>
              <p className="text-base text-zinc-600 leading-relaxed">
                We measure our success by the growth of your product. From early startup validation to high-scale enterprise operations, we remain committed to engineering excellence.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white border border-zinc-200/80">
                  <span className="text-3xl font-extrabold text-purple-600 font-mono">100+</span>
                  <p className="text-xs text-zinc-500 mt-1 font-medium">Projects Delivered</p>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-zinc-200/80">
                  <span className="text-3xl font-extrabold text-purple-600 font-mono">98%</span>
                  <p className="text-xs text-zinc-500 mt-1 font-medium">Client Satisfaction</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
