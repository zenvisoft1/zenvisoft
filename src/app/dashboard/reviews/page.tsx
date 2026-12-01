import React from 'react';
import type { Metadata } from 'next';
import { MessageSquareQuote } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/dashboard';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Client Reviews',
};

export default async function DashboardReviewsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Reviews"
        description="Curate verified client testimonials and ratings showcased across the site."
      />
      <EmptyState
        title="Client Reviews"
        description="Coming soon"
        icon={MessageSquareQuote}
      />
    </div>
  );
}

