import React from 'react';
import type { Metadata } from 'next';
import { LayoutDashboard } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/dashboard';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Overview',
};

export default async function DashboardOverviewPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="Executive metrics, recent inquiries, and workspace activity across Zenvisoft."
      />
      <EmptyState
        title="Overview"
        description="Coming soon"
        icon={LayoutDashboard}
      />
    </div>
  );
}

