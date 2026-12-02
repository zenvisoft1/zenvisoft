import React from 'react';
import { CTASection } from '@/components/landing/CTASection';
import { InsightsSection } from '@/components/landing/InsightsSection';
import { TeamSection } from '@/components/team/TeamSection';

export const metadata = {
  title: 'About Us | Zenvisoft',
  description:
    'Learn about Zenvisoft engineering standards, product philosophy, and the senior team behind our software.',
};

export default function AboutPage() {
  return (
    <div className="flex flex-col w-full">
      <InsightsSection />
      <TeamSection showFilter />
      <CTASection />
    </div>
  );
}
