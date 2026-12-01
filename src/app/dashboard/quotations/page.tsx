import React from 'react';
import type { Metadata } from 'next';
import { FileSpreadsheet } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/dashboard';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Quotations',
};

export default async function DashboardQuotationsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quotations"
        description="Track client proposals, investment ranges, and software estimates."
      />
      <EmptyState
        title="Quotations"
        description="Coming soon"
        icon={FileSpreadsheet}
      />
    </div>
  );
}

