import React from 'react';
import type { Metadata } from 'next';
import { Layers } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/dashboard';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Services',
};

export default async function DashboardServicesPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services"
        description="Configure enterprise service offerings, process timelines, and detail pages."
      />
      <EmptyState title="Services" description="Coming soon" icon={Layers} />
    </div>
  );
}

