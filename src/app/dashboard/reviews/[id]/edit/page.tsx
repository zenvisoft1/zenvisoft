import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/dashboard';
import { ReviewForm } from '@/components/dashboard/reviews/ReviewForm';
import { requireAdmin } from '@/lib/auth';
import {
  getProjectOptionsForReviews,
  getReviewById,
} from '@/lib/data/reviews';

export const metadata: Metadata = {
  title: 'Edit Client Review',
};

export default async function EditReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const [review, projectOptions] = await Promise.all([
    getReviewById(id),
    getProjectOptionsForReviews(),
  ]);

  if (!review) {
    notFound();
  }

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
          title={`Edit Review — ${review.clientName}`}
          description="Update client quote, star rating, permission status, and home page placement."
        />
      </div>

      <ReviewForm
        mode="edit"
        initialData={review}
        projectOptions={projectOptions}
      />
    </div>
  );
}

