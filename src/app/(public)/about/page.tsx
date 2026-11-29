import React from 'react';
import { CTASection } from '@/components/landing/CTASection';
import { InsightsSection } from '@/components/landing/InsightsSection';
import { TeamSection } from '@/components/landing/TeamSection';

export const metadata = {
  title: 'About Us | Zenvisoft',
};

export default function AboutPage() {
  return (
    <div className="flex flex-col w-full">
      <InsightsSection />
      <TeamSection />
      <CTASection />
    </div>
  );
}
