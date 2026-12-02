import React from 'react';
import type { Metadata } from 'next';
import { ContactSection } from '@/components/landing/ContactSection';
import { Container } from '@/components/layout/Container';
import { PublicSiteShell } from '@/components/layout/PublicSiteShell';
import { QuickMessageForm } from '@/components/shared/QuickMessageForm';
import { createFormStartToken } from '@/lib/spam-guard';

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

  let initialFormToken = '';
  try {
    initialFormToken = createFormStartToken();
  } catch {
    // Refreshed on client mount if needed
  }

  return (
    <PublicSiteShell>
      <ContactSection selectedServiceSlug={selectedServiceSlug} />

      {/* Secondary Quick Question Message Form */}
      <section className="pb-24 bg-zinc-50 border-t border-zinc-200/60 pt-12">
        <Container>
          <div className="max-w-4xl mx-auto bg-white border border-zinc-200/80 rounded-3xl p-6 sm:p-10 shadow-sm">
            <QuickMessageForm initialFormToken={initialFormToken} />
          </div>
        </Container>
      </section>
    </PublicSiteShell>
  );
}
