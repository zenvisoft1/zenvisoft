import React from 'react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { Box, Edit3, Code, Crown, Share2 } from 'lucide-react';

const PROCESS_STEPS = [
  {
    step: 'Step 1',
    isActive: true,
    title: 'Discovery (Week 1)',
    description: 'Requirement workshops, technical scoping, and a fixed roadmap.',
    icon: Box,
  },
  {
    step: 'Step 2',
    isActive: false,
    title: 'Design (Weeks 2-3)',
    description: 'Wireframes, clickable prototypes, and a design system you approve before we code.',
    icon: Edit3,
  },
  {
    step: 'Step 3',
    isActive: false,
    title: 'Development (Weeks 3-8)',
    description: 'Weekly demos and code reviews, so you always see real progress.',
    icon: Code,
  },
  {
    step: 'Step 4',
    isActive: false,
    title: 'Quality Assurance',
    description: 'Automated tests, performance audits, and security checks before every release.',
    icon: Crown,
  },
  {
    step: 'Step 5',
    isActive: false,
    title: 'Deployment',
    description: 'Zero-downtime launch, monitoring setup, and 30 days of post-launch support.',
    icon: Share2,
  },
];

export function ProcessSection() {
  return (
    <section className="py-24 bg-[#f9f9fb] relative">
      <Container>
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto gap-4 mb-16">
          <Badge variant="outline" className="w-fit border-[#01163B] text-[#01163B]">
            Working process
          </Badge>

          <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            A transparent process, from kickoff to launch.
          </h2>

          <p className="text-base text-zinc-600 font-normal leading-relaxed">
            Structured delivery with clear milestones, weekly demos, and predictable releases every step of the way.
          </p>
        </div>

        {/* 5-Step Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {PROCESS_STEPS.map((stepItem, idx) => {
            const IconComponent = stepItem.icon;
            return (
              <div
                key={idx}
                className={`rounded-3xl flex flex-col justify-between overflow-hidden border transition-all duration-300 ${
                  stepItem.isActive
                    ? 'bg-white border-[#01163B] shadow-xl ring-2 ring-[#01163B]/20'
                    : 'bg-white border-zinc-200/80 shadow-xs hover:border-zinc-300'
                }`}
              >
                {/* Active Step Top Banner */}
                {stepItem.isActive && (
                  <div className="bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white font-semibold text-xs py-2 text-center">
                    {stepItem.step}
                  </div>
                )}

                {/* Card Body */}
                <div className="p-6 flex flex-col gap-6 flex-1 justify-between">
                  {/* Icon Circle */}
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      stepItem.isActive
                        ? 'bg-[#01163B]/10 border border-[#01163B]/20 text-[#01163B]'
                        : 'bg-zinc-100/80 border border-zinc-200/60 text-zinc-800'
                    }`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>

                  {/* Title & Description */}
                  <div className="flex flex-col gap-2">
                    <h3 className="text-base font-bold text-zinc-900">{stepItem.title}</h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">
                      {stepItem.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
