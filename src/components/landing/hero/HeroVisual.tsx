import React from 'react';
import {
  Activity,
  Boxes,
  CheckCircle2,
  GitBranch,
  Layers,
  Lock,
  ShieldCheck,
  Terminal,
} from 'lucide-react';

const CHART_BARS = [40, 56, 48, 72, 64, 82, 92] as const;

const WORKSPACE_ROWS = [
  {
    name: 'API Gateway',
    Icon: Layers,
    barWidth: 'w-8 sm:w-10 lg:w-16',
  },
  {
    name: 'Tenant Auth',
    Icon: ShieldCheck,
    barWidth: 'w-8 sm:w-10 lg:w-16',
  },
] as const;

/**
 * Clean, pure CSS + inline SVG architectural workspace illustration.
 * Zero external image requests and zero numerical or performance claims.
 */
export function HeroVisual() {
  return (
    <div
      data-hero-visual
      aria-hidden="true"
      className="relative w-full select-none overflow-visible pt-5 pb-10 px-2 sm:pt-4 sm:pb-6 sm:px-7 lg:max-h-[calc(100svh-9rem)]"
    >
      {/* Soft Blue Radial Glow Behind Visual */}
      <div className="pointer-events-none absolute -inset-4 sm:-inset-8 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(37,99,235,0.20),rgba(10,26,68,0.06),transparent)] blur-2xl" />

      {/* Subtle Edge-Faded Dotted Grid Pattern (Pure CSS) */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(rgba(10, 26, 68, 0.14) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          maskImage:
            'radial-gradient(ellipse 75% 75% at 50% 50%, #000 35%, transparent 80%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 75% at 50% 50%, #000 35%, transparent 80%)',
        }}
      />

      {/* Desktop-Only Parallax Target */}
      <div data-hero-parallax className="relative">
        {/* Main Browser Mockup Card (+10% larger proportions, generous bottom clearance for corner card) */}
        <div className="relative rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white shadow-[0_28px_70px_-20px_rgba(10,26,68,0.18)] overflow-hidden">
          {/* Top Browser Bar: Three Dots + Neutral Lock Address Bar (No fake URL, no Illustration badge) */}
          <div className="flex items-center gap-3 px-4 sm:px-5 py-2.5 border-b border-slate-100 bg-slate-50/85">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </div>

            <div className="mx-auto flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 w-32 sm:w-48">
              <Lock className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="h-1.5 flex-1 rounded-full bg-slate-200/90" />
            </div>

            <div className="w-9 shrink-0" />
          </div>

          {/* Browser Body: 4-Icon Sidebar + Clean Canvas */}
          <div className="grid grid-cols-12 min-h-[290px] sm:min-h-[300px]">
            {/* Left Sidebar: 4 Icons Only */}
            <div className="col-span-2 border-r border-slate-100 bg-slate-50/50 py-4 flex flex-col items-center gap-3">
              <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-[#0a1a44] text-white flex items-center justify-center shadow-xs">
                <Activity className="w-4 h-4 text-sky-300" />
              </div>
              <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl text-slate-400 flex items-center justify-center">
                <Boxes className="w-4 h-4" />
              </div>
              <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl text-slate-400 flex items-center justify-center">
                <GitBranch className="w-4 h-4" />
              </div>
              <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl text-slate-400 flex items-center justify-center">
                <Terminal className="w-4 h-4" />
              </div>
            </div>

            {/* Main Canvas: Heading Skeleton + 1 Chart + 2 Full-Label Rows */}
            <div className="col-span-10 p-3 sm:p-4 pb-8 flex flex-col gap-3">
              {/* Heading Skeleton Line */}
              <div className="flex items-center justify-between gap-4">
                <div className="h-3 w-28 sm:w-44 rounded-full bg-slate-200/90" />
                <div className="h-2.5 w-12 sm:w-16 rounded-full bg-blue-100" />
              </div>

              {/* Single Chart (Bars + Smooth Trend Line) */}
              <div className="relative rounded-2xl border border-slate-100 bg-gradient-to-b from-slate-50/75 to-white p-2.5 sm:p-3">
                <div className="relative h-28 sm:h-[150px] flex items-end justify-between gap-2 sm:gap-3 pt-4 px-1">
                  <svg
                    viewBox="0 0 240 88"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-x-1.5 top-2.5 h-24 sm:h-28 w-[calc(100%-0.75rem)] z-10"
                  >
                    <defs>
                      <linearGradient
                        id="heroChartStroke"
                        x1="0"
                        y1="0"
                        x2="240"
                        y2="0"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop offset="0%" stopColor="#0a1a44" />
                        <stop offset="60%" stopColor="#1d4ed8" />
                        <stop offset="100%" stopColor="#0ea5e9" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M6 64 C 38 48, 60 54, 90 38 C 118 22, 144 30, 176 18 C 200 10, 218 13, 234 6"
                      stroke="url(#heroChartStroke)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>

                  {CHART_BARS.map((height, idx) => (
                    <div
                      key={idx}
                      className="flex-1 flex items-end justify-center h-full"
                    >
                      <div
                        className="w-full max-w-[26px] rounded-t-lg bg-gradient-to-t from-[#0a1a44]/12 via-blue-500/20 to-blue-600/35 border-t border-x border-blue-500/25"
                        style={{
                          height: `${height}%`,
                          opacity: idx === CHART_BARS.length - 1 ? 1 : 0.78,
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Two List Rows Only (full labels without truncation; compact progress bars) */}
              <div className="space-y-2">
                {WORKSPACE_ROWS.map(({ name, Icon, barWidth }) => (
                  <div
                    key={name}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-100 bg-slate-50/75 px-3 sm:px-3.5 py-2"
                  >
                    <div className="flex items-center gap-2.5 shrink-0">
                      <div className="h-7 w-7 rounded-lg bg-[#0a1a44]/[0.07] text-[#0a1a44] flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-sm font-semibold text-slate-800 whitespace-nowrap">
                        {name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div
                        className={`h-2 ${barWidth} rounded-full bg-slate-200/90 overflow-hidden`}
                      >
                        <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#0a1a44]/65 to-blue-600/75" />
                      </div>
                      <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Floating Card 1: "Deployed" Status Chip (Outer Top-Right Corner — whitespace-nowrap, never clipped) */}
        <div
          data-hero-float="1"
          className="absolute -top-3 -right-3 z-20 flex items-center gap-2 rounded-full border border-emerald-200/90 bg-white px-3.5 py-1.5 shadow-lg shadow-slate-900/10 whitespace-nowrap"
        >
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="text-xs font-bold text-slate-800">Deployed</span>
        </div>

        {/* Floating Card 2: TypeScript Code Card (Wider min-w, full unclipped lines on all viewports) */}
        <div
          data-hero-float="2"
          className="absolute -bottom-4 -left-5 z-20 rounded-2xl border border-slate-800 bg-[#0a1a44] px-4 py-2.5 text-left shadow-xl shadow-[#0a1a44]/25 w-max min-w-[270px] max-w-full"
        >
          <div className="flex items-center justify-between gap-3 mb-1 border-b border-white/10 pb-1">
            <span className="text-[10px] font-mono text-sky-300 whitespace-nowrap">
              deploy.ts
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
          </div>
          <pre className="font-mono text-[11px] leading-relaxed text-slate-200 whitespace-nowrap">
            <code>
              <span className="text-sky-300">export const</span> edge ={' '}
              <span className="text-emerald-300">true</span>;
              <br />
              <span className="text-sky-300">export const</span> region ={' '}
              <span className="text-amber-200">&quot;auto&quot;</span>;
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}
