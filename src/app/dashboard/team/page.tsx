import React from 'react';
import type { Metadata } from 'next';
import { Users } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/dashboard';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Team Members',
};

export default async function DashboardTeamPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team Members"
        description="Manage engineering leadership, designers, and public team profiles."
      />
      <EmptyState title="Team Members" description="Coming soon" icon={Users} />
    </div>
  );
}

