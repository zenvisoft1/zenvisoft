import React from 'react';
import type { Metadata } from 'next';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/dashboard';
import { ReviewsList } from '@/components/dashboard/reviews/ReviewsList';
import { requireAdmin } from '@/lib/auth';
import { getAllReviewsForAdmin } from '@/lib/data/reviews';

export const metadata: Metadata = {
  title: 'Client Reviews',
};

export default async function DashboardReviewsPage() {
  await requireAdmin();
  const reviews = await getAllReviewsForAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Client Reviews"
        description="Manage the testimonials shown on your website."
        action={{
          label: 'Add Review',
          href: '/dashboard/reviews/new',
          icon: Plus,
        }}
      />

      <ReviewsList reviews={reviews} />
    </div>
  );
}
