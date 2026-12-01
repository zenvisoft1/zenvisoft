import React from 'react';
import type { Metadata } from 'next';
import { FolderKanban } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/dashboard';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Projects & Work',
};

export default async function DashboardProjectsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects & Work"
        description="Manage published case studies, client deliverables, and portfolio items."
      />
      <EmptyState
        title="Projects & Work"
        description="Coming soon"
        icon={FolderKanban}
      />
    </div>
  );
}

