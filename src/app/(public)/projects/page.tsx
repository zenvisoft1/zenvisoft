import React from 'react';
import { CTASection } from '@/components/landing/CTASection';
import { ProjectsSection } from '@/components/landing/ProjectsSection';
import { TestimonialsSection } from '@/components/landing/TestimonialsSection';

export const metadata = {
  title: 'Case Studies & Projects | Zenvisoft',
};

export default function ProjectsPage() {
  return (
    <div className="flex flex-col w-full">
      <ProjectsSection />
      <TestimonialsSection />
      <CTASection />
    </div>
  );
}
