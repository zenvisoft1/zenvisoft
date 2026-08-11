import React from 'react';
import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { Box, Edit3, Code, Crown, Share2 } from 'lucide-react';

const PROCESS_STEPS = [
  {
    step: 'Step 1',
    isActive: true,
    title: 'Discovery',
    description: 'We dive deep into your goals, target audience, and project requirements.',
    icon: Box,
  },
  {
    step: 'Step 2',
    isActive: false,
    title: 'Design',
    description: 'Creating high-fidelity prototypes and intuitive user journeys.',
    icon: Edit3,
  },
  {
    step: 'Step 3',
    isActive: false,
    title: 'Development',
    description: 'Turning designs into clean, maintainable, and scalable code.',
    icon: Code,
  },
  {
    step: 'Step 4',
    isActive: false,
    title: 'Quality Assurance',
    description: 'Rigorous testing to ensure a bug-free and polished launch.',
    icon: Crown,
  },
  {
    step: 'Step 5',
    isActive: false,
    title: 'Deployment',
    description: 'Setting your project live and providing post-launch support.',
    icon: Share2,
  },
];

export function ProcessSection() {
  return (
    <section className="py-24 bg-[#f9f9fb] relative">
      <Container>
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto gap-4 mb-16">
          <Badge variant="outline" className="w-fit border-purple-500 text-purple-600">
            Working process
          </Badge>

          <h2 className="text-4xl sm:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            From initial concept to successful launch.
          </h2>

          <p className="text-base text-zinc-600 font-normal leading-relaxed">
            Our structured approach ensures your project stays on track, on budget, and beyond expectations.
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
                    ? 'bg-white border-purple-400 shadow-xl ring-2 ring-purple-500/20'
                    : 'bg-white border-zinc-200/80 shadow-xs hover:border-zinc-300'
                }`}
              >
                {/* Active Step Top Banner */}
                {stepItem.isActive && (
                  <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 text-white font-semibold text-xs py-2 text-center">
                    {stepItem.step}
                  </div>
                )}

                {/* Card Body */}
                <div className="p-6 flex flex-col gap-6 flex-1 justify-between">
                  {/* Icon Circle */}
                  <div className="w-12 h-12 rounded-2xl bg-zinc-100/80 border border-zinc-200/60 flex items-center justify-center text-zinc-800">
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

        {/* Bottom CTA Button */}
        <div className="flex justify-center mt-12">
          <Link
            href="/contact"
            className="inline-flex items-center justify-center px-8 py-3 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 shadow-md shadow-purple-500/25 hover:opacity-95 transition-opacity"
          >
            Start a project
          </Link>
        </div>
      </Container>
    </section>
  );
}
