import React from 'react';
import { CTASection } from '@/components/landing/CTASection';
import { ProcessSection } from '@/components/landing/ProcessSection';
import { ServicesSection } from '@/components/landing/ServicesSection';

export const metadata = {
  title: 'Services | Zenvisoft',
};

export default function ServicesPage() {
  return (
    <div className="flex flex-col w-full">
      <ServicesSection />
      <ProcessSection />
      <CTASection />
    </div>
  );
}
