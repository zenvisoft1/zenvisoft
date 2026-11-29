import React from 'react';
import { CareersSection } from '@/components/landing/CareersSection';
import { ContactSection } from '@/components/landing/ContactSection';

export const metadata = {
  title: 'Careers | Zenvisoft',
};

export default function CareersPage() {
  return (
    <div className="flex flex-col w-full">
      <CareersSection />
      <ContactSection />
    </div>
  );
}
