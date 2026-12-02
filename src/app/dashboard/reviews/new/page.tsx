import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/dashboard';
import { ReviewForm } from '@/components/dashboard/reviews/ReviewForm';
import { requireAdmin } from '@/lib/auth';
import {
  getAllReviewsForAdmin,
  getProjectOptionsForReviews,
} from '@/lib/data/reviews';

export const metadata: Metadata = {
  title: 'Add Client Review',
};

export default async function NewReviewPage() {
  await requireAdmin();

  const [existingReviews, projectOptions] = await Promise.all([
    getAllReviewsForAdmin(),
    getProjectOptionsForReviews(),
  ]);

  const highestOrder = existingReviews.reduce(
    (max, item) => (item.order > max ? item.order : max),
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/reviews"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Client Reviews</span>
        </Link>

        <PageHeader
          title="Add Client Review"
          description="Record a verified client testimonial and link it to an optional case study."
        />
      </div>

      <ReviewForm
        mode="create"
        projectOptions={projectOptions}
        defaultOrder={highestOrder + 1}
      />
    </div>
  );
}

