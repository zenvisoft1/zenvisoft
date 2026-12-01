import React from 'react';
import type { Metadata } from 'next';
import { ContactSection } from '@/components/landing/ContactSection';
import { PublicSiteShell } from '@/components/layout/PublicSiteShell';

export const metadata: Metadata = {
  title: 'Contact | Zenvisoft',
  description:
    'Share your idea or requirements and our engineering team will reply within 24 hours.',
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string }>;
}) {
  const params = await searchParams;
  const selectedServiceSlug =
    typeof params.service === 'string' ? params.service : undefined;

  return (
    <PublicSiteShell>
      <ContactSection selectedServiceSlug={selectedServiceSlug} />
    </PublicSiteShell>
  );
}
