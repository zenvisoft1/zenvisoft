import React from 'react';
import type { Metadata } from 'next';
import { Settings } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/dashboard';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Site Settings',
};

export default async function DashboardSettingsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Site Settings"
        description="Update global company contact details, social links, and SEO defaults."
      />
      <EmptyState
        title="Site Settings"
        description="Coming soon"
        icon={Settings}
      />
    </div>
  );
}

