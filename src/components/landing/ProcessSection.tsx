'use client';

import React, { useState } from 'react';
import { Box, Code, Crown, Edit3, Share2 } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';

const PROCESS_STEPS = [
  {
    step: 'Step 1',
    title: 'Discovery (Week 1)',
    description:
      'Requirement workshops, technical scoping, and a fixed roadmap.',
    icon: Box,
  },
  {
    step: 'Step 2',
    title: 'Design (Weeks 2-3)',
    description:
      'Wireframes, clickable prototypes, and a design system you approve before we code.',
    icon: Edit3,
  },
  {
    step: 'Step 3',
    title: 'Development (Weeks 3-8)',
    description:
      'Weekly demos and code reviews, so you always see real progress.',
    icon: Code,
  },
  {
    step: 'Step 4',
    title: 'Quality Assurance',
    description:
      'Automated tests, performance audits, and security checks before every release.',
    icon: Crown,
  },
  {
    step: 'Step 5',
    title: 'Deployment',
    description:
      'Zero-downtime launch, monitoring setup, and 30 days of post-launch support.',
    icon: Share2,
  },
];

export function ProcessSection() {
  const [activeStep, setActiveStep] = useState<number>(0);

  return (
    <section className="py-24 bg-[#f9f9fb] relative">
      <Container>
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto gap-4 mb-16">
          <Badge
            variant="outline"
            className="w-fit border-[#01163B] text-[#01163B]"
          >
            Working process
          </Badge>

          <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            A transparent process, from kickoff to launch.
          </h2>

          <p className="text-base text-zinc-600 font-normal leading-relaxed">
            Structured delivery with clear milestones, weekly demos, and predictable releases every step of the way.
          </p>
        </div>

        {/* 5-Step Interactive Cards Row */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
          onMouseLeave={() => setActiveStep(0)}
        >
          {PROCESS_STEPS.map((stepItem, idx) => {
            const IconComponent = stepItem.icon;
            const isActive = activeStep === idx;

            return (
              <div
                key={stepItem.step}
                tabIndex={0}
                onMouseEnter={() => setActiveStep(idx)}
                onFocus={() => setActiveStep(idx)}
                onClick={() => setActiveStep(idx)}
                className={cn(
                  'min-h-[260px] rounded-3xl flex flex-col justify-between overflow-hidden border transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2',
                  isActive
                    ? 'bg-white border-[#01163B] shadow-xl ring-2 ring-[#01163B]/20 -translate-y-1'
                    : 'bg-white border-zinc-200/80 shadow-xs hover:border-zinc-300'
                )}
              >
                {/* Animated Top Step Banner */}
                <div
                  className={cn(
                    'bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white font-semibold text-xs text-center overflow-hidden transition-all duration-300',
                    isActive ? 'max-h-9 py-2 opacity-100' : 'max-h-0 py-0 opacity-0'
                  )}
                >
                  {stepItem.step}
                </div>

                {/* Card Body */}
                <div className="p-6 flex flex-col gap-6 flex-1 justify-between">
                  {/* Icon Box */}
                  <div
                    className={cn(
                      'w-12 h-12 rounded-2xl flex items-center justify-center border transition-colors duration-300',
                      isActive
                        ? 'bg-[#01163B]/10 border-[#01163B]/20 text-[#01163B]'
                        : 'bg-zinc-100/80 border-zinc-200/60 text-zinc-800'
                    )}
                  >
                    <IconComponent className="w-5 h-5" aria-hidden="true" />
                  </div>

                  {/* Title & Description */}
                  <div className="flex flex-col gap-2">
                    <h3 className="text-base font-bold text-zinc-900">
                      {stepItem.title}
                    </h3>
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
