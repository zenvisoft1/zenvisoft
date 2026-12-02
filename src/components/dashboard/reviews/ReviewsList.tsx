'use client';

import React, { useOptimistic, useState, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  MessageSquareQuote,
  Pencil,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  deleteReview,
  moveReview,
  toggleReviewFeatured,
  toggleReviewVisibility,
} from '@/app/actions/reviews';
import {
  ConfirmDialog,
  DataTableShell,
  EmptyState,
  StatusBadge,
} from '@/components/dashboard';
import type { AdminReviewDTO } from '@/lib/data/reviews';
import { getReviewSourceConfig } from '@/lib/review-sources';
import { isNextOptimizableImage } from '@/lib/service-icons';
import { cn } from '@/lib/utils';

export interface ReviewsListProps {
  reviews: AdminReviewDTO[];
}

type OptimisticAction =
  | { type: 'visibility'; id: string }
  | { type: 'featured'; id: string };

function ClientAvatarThumb({ review }: { review: AdminReviewDTO }) {
  if (review.avatar.url) {
    return (
      <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-700/80 shrink-0 bg-slate-900">
        <Image
          src={review.avatar.url}
          alt={review.clientName}
          fill
          sizes="40px"
          unoptimized={!isNextOptimizableImage(review.avatar.url)}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1d4ed8] to-[#2563eb] text-white text-xs font-extrabold tracking-wider uppercase flex items-center justify-center shrink-0">
      {review.initials}
    </div>
  );
}

function CompactStars({ rating }: { rating: number }) {
  return (
    <div
      role="img"
      aria-label={`Rated ${rating} out of 5`}
      className="inline-flex items-center gap-0.5"
    >
      {[1, 2, 3, 4, 5].map((idx) => (
        <Star
          key={idx}
          className={cn(
            'w-3.5 h-3.5',
            idx <= rating
              ? 'fill-amber-400 text-amber-400'
              : 'fill-transparent text-slate-700'
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

const NO_PERMISSION_TOOLTIP =
  'Client permission is not confirmed. Edit this review and check the permission box before making it visible.';

export function ReviewsList({ reviews }: ReviewsListProps) {
  const [optimisticReviews, applyOptimistic] = useOptimistic(
    reviews,
    (state: AdminReviewDTO[], action: OptimisticAction) =>
      state.map((item) => {
        if (item.id !== action.id) return item;
        if (action.type === 'visibility') {
          return { ...item, isVisible: !item.isVisible };
        }
        return { ...item, isFeatured: !item.isFeatured };
      })
  );

  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<AdminReviewDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (optimisticReviews.length === 0) {
    return (
      <EmptyState
        title="No client reviews yet"
        description="Add verified client testimonials to showcase on your home page, reviews page, and case studies."
        icon={MessageSquareQuote}
        action={
          <Link
            href="/dashboard/reviews/new"
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-white text-xs sm:text-sm font-semibold shadow-lg shadow-blue-600/25 hover:from-blue-600 hover:to-blue-500 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add your first review</span>
          </Link>
        }
      />
    );
  }

  function handleToggleVisibility(review: AdminReviewDTO) {
    if (!review.hasClientPermission) return;

    startTransition(async () => {
      applyOptimistic({ type: 'visibility', id: review.id });
      const res = await toggleReviewVisibility(review.id);
      if (res.success) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleToggleFeatured(review: AdminReviewDTO) {
    startTransition(async () => {
      applyOptimistic({ type: 'featured', id: review.id });
      const res = await toggleReviewFeatured(review.id);
      if (res.success) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleMove(id: string, direction: 'up' | 'down') {
    startTransition(async () => {
      const res = await moveReview(id, direction);
      if (!res.success) {
        toast.error(res.message);
      }
    });
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await deleteReview(deleteTarget.id);
      if (res.success) {
        toast.success(res.message);
        setDeleteTarget(null);
      } else {
        toast.error(res.message);
      }
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden lg:block">
        <DataTableShell
          columns={[
            { key: 'order', header: 'Order', className: 'w-24' },
            { key: 'client', header: 'Client' },
            { key: 'rating', header: 'Rating' },
            { key: 'review', header: 'Review' },
            { key: 'source', header: 'Source' },
            { key: 'featured', header: 'Featured', className: 'text-center' },
            { key: 'status', header: 'Status' },
            { key: 'actions', header: 'Actions', className: 'text-right' },
          ]}
        >
          {optimisticReviews.map((review, index) => {
            const isFirst = index === 0;
            const isLast = index === optimisticReviews.length - 1;
            const sourceCfg = getReviewSourceConfig(review.source);
            const subtitle = [review.clientRole, review.company]
              .filter(Boolean)
              .join(' • ');

            return (
              <tr
                key={review.id}
                className="hover:bg-white/[0.02] transition-colors"
              >
                {/* Order */}
                <td className="px-5 py-4">
                  <div className="inline-flex items-center gap-1.5">
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={isPending || isFirst}
                        onClick={() => handleMove(review.id, 'up')}
                        aria-label={`Move review from ${review.clientName} up`}
                        className="w-6 h-6 rounded-md border border-console-border bg-console-surface hover:bg-white/[0.06] text-slate-300 inline-flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                      >
                        <ArrowUp className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isPending || isLast}
                        onClick={() => handleMove(review.id, 'down')}
                        aria-label={`Move review from ${review.clientName} down`}
                        className="w-6 h-6 rounded-md border border-console-border bg-console-surface hover:bg-white/[0.06] text-slate-300 inline-flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                      >
                        <ArrowDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-slate-800/80 text-xs font-mono font-semibold text-slate-300">
                      #{review.order}
                    </span>
                  </div>
                </td>

                {/* Client */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3 min-w-[180px]">
                    <ClientAvatarThumb review={review} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">
                        {review.clientName}
                      </p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {subtitle}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Rating */}
                <td className="px-5 py-4 whitespace-nowrap">
                  <CompactStars rating={review.rating} />
                </td>

                {/* Review Snippet */}
                <td className="px-5 py-4 max-w-[260px]">
                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    &ldquo;{review.message}&rdquo;
                  </p>
                  {review.projectTitle && (
                    <span className="inline-block mt-1 text-[11px] font-medium text-blue-400 truncate max-w-full">
                      Case Study: {review.projectTitle}
                    </span>
                  )}
                </td>

                {/* Source Badge */}
                <td className="px-5 py-4 whitespace-nowrap">
                  <span
                    className={cn(
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                      sourceCfg.badgeClass
                    )}
                  >
                    {sourceCfg.label}
                  </span>
                </td>

                {/* Featured Star Toggle */}
                <td className="px-5 py-4 text-center">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggleFeatured(review)}
                    aria-label={
                      review.isFeatured
                        ? `Remove ${review.clientName} from home page featured reviews`
                        : `Feature ${review.clientName} on home page`
                    }
                    title={
                      review.isFeatured
                        ? 'Featured on home page'
                        : 'Click to feature on home page'
                    }
                    className="w-8 h-8 rounded-lg border border-console-border bg-console-surface hover:bg-white/[0.06] inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <Star
                      className={cn(
                        'w-4 h-4 transition-colors',
                        review.isFeatured
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-transparent text-slate-500'
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </td>

                {/* Status + No Permission Guard */}
                <td className="px-5 py-4">
                  <div className="flex flex-col items-start gap-1.5">
                    {!review.hasClientPermission ? (
                      <div
                        title={NO_PERMISSION_TOOLTIP}
                        className="group relative flex flex-col items-start gap-1"
                      >
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          <AlertTriangle
                            className="w-3 h-3"
                            aria-hidden="true"
                          />
                          <span>No permission</span>
                        </span>

                        <button
                          type="button"
                          disabled
                          title={NO_PERMISSION_TOOLTIP}
                          aria-label={NO_PERMISSION_TOOLTIP}
                          className="inline-flex items-center gap-1.5 opacity-45 cursor-not-allowed"
                        >
                          <StatusBadge variant="inactive" label="Hidden" />
                          <EyeOff
                            className="w-3.5 h-3.5 text-slate-500"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggleVisibility(review)}
                        aria-label={
                          review.isVisible
                            ? `Hide review from ${review.clientName}`
                            : `Show review from ${review.clientName}`
                        }
                        className="group inline-flex items-center gap-2 rounded-full cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                      >
                        <StatusBadge
                          variant={review.isVisible ? 'active' : 'inactive'}
                          label={review.isVisible ? 'Visible' : 'Hidden'}
                        />
                        {review.isVisible ? (
                          <Eye
                            className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-colors"
                            aria-hidden="true"
                          />
                        ) : (
                          <EyeOff
                            className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition-colors"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    )}
                  </div>
                </td>

                {/* Actions */}
                <td className="px-5 py-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-2">
                    <Link
                      href={`/dashboard/reviews/${review.id}/edit`}
                      className="h-8 px-3 rounded-lg border border-console-border bg-console-surface hover:bg-white/[0.06] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(review)}
                      aria-label={`Delete review from ${review.clientName}`}
                      className="h-8 px-2.5 rounded-lg border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-300 inline-flex items-center gap-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </DataTableShell>
      </div>

      {/* Mobile & Tablet Stacked Cards */}
      <div className="lg:hidden flex flex-col gap-3.5">
        {optimisticReviews.map((review, index) => {
          const isFirst = index === 0;
          const isLast = index === optimisticReviews.length - 1;
          const sourceCfg = getReviewSourceConfig(review.source);
          const subtitle = [review.clientRole, review.company]
            .filter(Boolean)
            .join(' • ');

          return (
            <div
              key={review.id}
              className="rounded-2xl border border-console-border bg-console-card/90 p-4 space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ClientAvatarThumb review={review} />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">
                      {review.clientName}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggleFeatured(review)}
                    aria-label="Toggle featured on home page"
                    className="w-8 h-8 rounded-lg border border-console-border bg-console-surface inline-flex items-center justify-center"
                  >
                    <Star
                      className={cn(
                        'w-4 h-4',
                        review.isFeatured
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-500'
                      )}
                      aria-hidden="true"
                    />
                  </button>
                  <span className="px-2 py-0.5 rounded-md bg-slate-800/80 text-xs font-mono font-semibold text-slate-300">
                    #{review.order}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <CompactStars rating={review.rating} />
                <span
                  className={cn(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                    sourceCfg.badgeClass
                  )}
                >
                  {sourceCfg.label}
                </span>

                {!review.hasClientPermission ? (
                  <span
                    title={NO_PERMISSION_TOOLTIP}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  >
                    <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                    <span>No permission</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggleVisibility(review)}
                    className="cursor-pointer"
                  >
                    <StatusBadge
                      variant={review.isVisible ? 'active' : 'inactive'}
                      label={review.isVisible ? 'Visible' : 'Hidden'}
                    />
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                &ldquo;{review.message}&rdquo;
              </p>

              <div className="pt-3 border-t border-console-border flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isPending || isFirst}
                    onClick={() => handleMove(review.id, 'up')}
                    aria-label={`Move ${review.clientName} up`}
                    className="h-8 w-8 rounded-lg border border-console-border bg-console-surface text-slate-300 inline-flex items-center justify-center disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending || isLast}
                    onClick={() => handleMove(review.id, 'down')}
                    aria-label={`Move ${review.clientName} down`}
                    className="h-8 w-8 rounded-lg border border-console-border bg-console-surface text-slate-300 inline-flex items-center justify-center disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="inline-flex items-center gap-2">
                  <Link
                    href={`/dashboard/reviews/${review.id}/edit`}
                    className="h-8 px-3 rounded-lg border border-console-border bg-console-surface text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(review)}
                    className="h-8 px-3 rounded-lg border border-rose-500/25 bg-rose-500/10 text-xs font-semibold text-rose-300 inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Client Review"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete the review from "${deleteTarget.clientName}"? Any uploaded Cloudinary photo will also be deleted.`
            : ''
        }
        confirmLabel="Delete Review"
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

