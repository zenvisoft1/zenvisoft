'use client';

import React, { useOptimistic, useState, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertTriangle,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  Pencil,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  deleteProject,
  toggleFeatured,
  togglePublish,
} from '@/app/actions/projects';
import {
  ConfirmDialog,
  DataTableShell,
  EmptyState,
  StatusBadge,
} from '@/components/dashboard';
import type { AdminProjectDTO } from '@/lib/data/projects';
import { PROJECT_BLUR_DATA_URL } from '@/lib/image-blur';
import { isNextOptimizableImage } from '@/lib/service-icons';
import { cn } from '@/lib/utils';

export interface ProjectsListProps {
  projects: AdminProjectDTO[];
}

type OptimisticAction =
  | { type: 'publish'; id: string }
  | { type: 'featured'; id: string };

function isReadyToPublish(project: AdminProjectDTO): boolean {
  return Boolean(
    project.title.trim() &&
      project.slug.trim() &&
      project.shortDescription.trim().length >= 10 &&
      project.problem.trim() &&
      project.solution.trim() &&
      project.result.trim() &&
      project.coverImage.url.trim()
  );
}

export function ProjectsList({ projects }: ProjectsListProps) {
  const [optimisticProjects, applyOptimistic] = useOptimistic(
    projects,
    (state: AdminProjectDTO[], action: OptimisticAction) =>
      state.map((item) => {
        if (item.id !== action.id) return item;
        if (action.type === 'publish') {
          return {
            ...item,
            status: item.status === 'published' ? 'draft' : 'published',
          };
        }
        return { ...item, featured: !item.featured };
      })
  );

  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<AdminProjectDTO | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  if (optimisticProjects.length === 0) {
    return (
      <EmptyState
        title="No case studies yet"
        description="Add your first real client project with metrics, problem/solution breakdown, tech stack, and gallery images."
        icon={FolderKanban}
        action={
          <Link
            href="/dashboard/projects/new"
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-white text-xs sm:text-sm font-semibold shadow-lg shadow-blue-600/25 hover:from-blue-600 hover:to-blue-500 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Project</span>
          </Link>
        }
      />
    );
  }

  function handleTogglePublish(project: AdminProjectDTO) {
    startTransition(async () => {
      if (project.status === 'draft' && !isReadyToPublish(project)) {
        const res = await togglePublish(project.id);
        toast.error(
          res.error ||
            'Complete title, slug, short description, problem, solution, result, and cover image before publishing.'
        );
        return;
      }

      applyOptimistic({ type: 'publish', id: project.id });
      const res = await togglePublish(project.id);
      if (res.success) {
        toast.success(res.message || 'Status updated.');
      } else {
        toast.error(res.error || 'Could not update publish status.');
      }
    });
  }

  function handleToggleFeatured(project: AdminProjectDTO) {
    startTransition(async () => {
      applyOptimistic({ type: 'featured', id: project.id });
      const res = await toggleFeatured(project.id);
      if (res.success) {
        toast.success(res.message || 'Featured status updated.');
      } else {
        toast.error(res.error || 'Could not toggle featured status.');
      }
    });
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await deleteProject(deleteTarget.id);
      if (res.success) {
        toast.success(res.message || 'Project deleted.');
        setDeleteTarget(null);
      } else {
        toast.error(res.error || 'Unable to delete project.');
      }
    } finally {
      setIsDeleting(false);
    }
  }

  const publishedCount = optimisticProjects.filter(
    (p) => p.status === 'published'
  ).length;
  const featuredCount = optimisticProjects.filter((p) => p.featured).length;

  return (
    <>
      <DataTableShell
        columns={[
          { key: 'project', header: 'Project' },
          {
            key: 'category',
            header: 'Category',
            className: 'hidden md:table-cell',
          },
          {
            key: 'metrics',
            header: 'Metrics',
            className: 'hidden lg:table-cell',
          },
          { key: 'status', header: 'Status' },
          { key: 'featured', header: 'Featured', className: 'text-center' },
          { key: 'actions', header: 'Actions', className: 'text-right' },
        ]}
        toolbar={
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <span className="text-sm font-bold text-white">
              Case Studies ({optimisticProjects.length})
            </span>
            <span className="text-xs text-slate-400">
              {publishedCount} published • {featuredCount} featured on the home
              page
            </span>
          </div>
        }
      >
        {optimisticProjects.map((project) => {
          const isPublished = project.status === 'published';
          const publishReady = isReadyToPublish(project);

          return (
            <tr
              key={project.id}
              className="group hover:bg-white/[0.02] transition-colors"
            >
              {/* Cover Thumbnail + Title + Client/Slug */}
              <td className="py-4 px-5">
                <div className="flex items-center gap-3.5 min-w-[220px]">
                  <div className="relative w-16 h-12 rounded-xl overflow-hidden border border-slate-700/80 bg-[#050f24] shrink-0">
                    {project.coverImage.url ? (
                      <Image
                        src={project.coverImage.url}
                        alt={project.title}
                        fill
                        sizes="64px"
                        placeholder="blur"
                        blurDataURL={PROJECT_BLUR_DATA_URL}
                        unoptimized={
                          !isNextOptimizableImage(project.coverImage.url)
                        }
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500">
                        <FolderKanban
                          className="w-4 h-4"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/projects/${project.id}/edit`}
                      className="text-sm font-semibold text-white hover:text-blue-400 transition-colors line-clamp-1"
                    >
                      {project.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-0.5">
                      <span className="font-mono text-[11px] text-slate-400 truncate max-w-[180px]">
                        /{project.slug}
                      </span>
                      {project.clientName && (
                        <>
                          <span aria-hidden="true">•</span>
                          <span className="truncate max-w-[140px]">
                            {project.clientName}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </td>

              {/* Category & Year */}
              <td className="py-4 px-5 hidden md:table-cell">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-medium text-slate-200">
                    {project.category}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {project.year}
                    {project.duration ? ` • ${project.duration}` : ''}
                  </span>
                </div>
              </td>

              {/* Top Metric Preview */}
              <td className="py-4 px-5 hidden lg:table-cell">
                {project.metrics[0] ? (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs">
                    <span className="font-bold text-blue-300">
                      {project.metrics[0].value}
                    </span>
                    <span className="text-slate-400 truncate max-w-[120px]">
                      {project.metrics[0].label}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-500">—</span>
                )}
              </td>

              {/* Status Badge */}
              <td className="py-4 px-5">
                <div className="flex items-center gap-1.5">
                  <StatusBadge
                    variant={isPublished ? 'published' : 'draft'}
                    label={isPublished ? 'Published' : 'Draft'}
                  />
                  {!isPublished && !publishReady && (
                    <span
                      title="Missing required fields to publish (shortDescription, problem, solution, result, or coverImage)"
                      className="text-amber-400 inline-flex"
                    >
                      <AlertTriangle
                        className="w-3.5 h-3.5"
                        aria-label="Incomplete for publishing"
                      />
                    </span>
                  )}
                </div>
              </td>

              {/* Featured Star Toggle */}
              <td className="py-4 px-5 text-center">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggleFeatured(project)}
                  aria-label={
                    project.featured
                      ? `Remove ${project.title} from featured`
                      : `Mark ${project.title} as featured`
                  }
                  title={
                    project.featured ? 'Featured on homepage' : 'Mark as featured'
                  }
                  className={cn(
                    'w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
                    project.featured
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500/25'
                      : 'text-slate-500 hover:text-amber-300 hover:bg-white/[0.05]'
                  )}
                >
                  <Star
                    className={cn(
                      'w-4 h-4',
                      project.featured && 'fill-amber-400'
                    )}
                    aria-hidden="true"
                  />
                </button>
              </td>

              {/* Actions */}
              <td className="py-4 px-5">
                <div className="flex items-center justify-end gap-1.5">
                  {isPublished && (
                    <a
                      href={`/case-studies/${project.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View live case study ${project.title}`}
                      title="View live case study"
                      className="w-8 h-8 rounded-lg border border-console-border bg-console-surface hover:bg-white/[0.06] text-slate-300 hover:text-white inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    >
                      <ExternalLink
                        className="w-3.5 h-3.5"
                        aria-hidden="true"
                      />
                    </a>
                  )}

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleTogglePublish(project)}
                    aria-label={
                      isPublished
                        ? `Unpublish ${project.title}`
                        : `Publish ${project.title}`
                    }
                    title={
                      isPublished
                        ? 'Move to draft'
                        : publishReady
                          ? 'Publish case study'
                          : 'Complete required fields to publish'
                    }
                    className={cn(
                      'w-8 h-8 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
                      isPublished
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                        : 'border-console-border bg-console-surface text-slate-300 hover:text-white hover:bg-white/[0.06]'
                    )}
                  >
                    {isPublished ? (
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>

                  <Link
                    href={`/dashboard/projects/${project.id}/edit`}
                    aria-label={`Edit ${project.title}`}
                    title="Edit project"
                    className="w-8 h-8 rounded-lg border border-console-border bg-console-surface hover:bg-white/[0.06] text-slate-300 hover:text-white inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setDeleteTarget(project)}
                    aria-label={`Delete ${project.title}`}
                    title="Delete project"
                    className="w-8 h-8 rounded-lg border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </td>
            </tr>
          );
        })}
      </DataTableShell>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete case study?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}" and remove its uploaded images from Cloudinary? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete Project"
        isLoading={isDeleting}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
