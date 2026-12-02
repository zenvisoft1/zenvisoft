import React from 'react';
import { HeroSection } from '@/components/landing/HeroSection';
import { ServicesSection } from '@/components/landing/ServicesSection';
import { ProcessSection } from '@/components/landing/ProcessSection';
import { ProjectsSection } from '@/components/landing/ProjectsSection';
import { TestimonialsSection } from '@/components/landing/TestimonialsSection';
import { TeamSection } from '@/components/landing/TeamSection';
import { InsightsSection } from '@/components/landing/InsightsSection';
import { ContactSection } from '@/components/landing/ContactSection';
import { CTASection } from '@/components/landing/CTASection';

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

      {/* 8. Contact Inquiry Form Section */}
      <ContactSection />

      {/* 9. Bottom Call-To-Action Banner */}
      <CTASection />
    </div>
  );
}
