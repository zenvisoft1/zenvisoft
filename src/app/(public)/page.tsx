import React from 'react';
import { HeroSection } from '@/components/landing/HeroSection';
import { ServicesSection } from '@/components/landing/ServicesSection';
import { ProcessSection } from '@/components/landing/ProcessSection';
import { ProjectsSection } from '@/components/landing/ProjectsSection';
import { TestimonialsSection } from '@/components/landing/TestimonialsSection';
import { TeamSection } from '@/components/landing/TeamSection';
import { CareersSection } from '@/components/landing/CareersSection';
import { InsightsSection } from '@/components/landing/InsightsSection';
import { ContactSection } from '@/components/landing/ContactSection';
import { CTASection } from '@/components/landing/CTASection';

export const metadata = {
  title: 'Zenvisoft - Software Engineering & Digital Product Agency',
  description: 'We build high-performing web platforms, mobile apps, AI solutions, and cloud architectures for ambitious startups and market leaders.',
};

export default function LandingPage() {
  return (
    <div className="flex flex-col w-full">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Services Section */}
      <ServicesSection />

      {/* 3. Process Workflow Section */}
      <ProcessSection />

      {/* 4. Portfolio / Selected Projects Section */}
      <ProjectsSection />

      {/* 5. Client Testimonials Section */}
      <TestimonialsSection />

      {/* 6. Company Insights & Philosophy Section */}
      <InsightsSection />

      {/* 7. Team Section */}
      <TeamSection />

      {/* 8. Open Careers Section */}
      {/* <CareersSection /> */}

      {/* 9. Contact Inquiry Form Section */}
      <ContactSection />

      {/* 10. Bottom Call-To-Action Banner */}
      <CTASection />
    </div>
  );
}
