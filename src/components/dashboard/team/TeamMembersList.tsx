'use client';

import React, { useOptimistic, useState, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  deleteTeamMember,
  moveTeamMember,
  toggleTeamVisibility,
} from '@/app/actions/team';
import {
  ConfirmDialog,
  DataTableShell,
  EmptyState,
  StatusBadge,
} from '@/components/dashboard';
import type { AdminTeamMemberDTO } from '@/lib/data/team';
import { isNextOptimizableImage } from '@/lib/service-icons';
import { getAvatarThemeConfig } from '@/lib/team-themes';
import { cn } from '@/lib/utils';

export interface TeamMembersListProps {
  members: AdminTeamMemberDTO[];
}

function MemberAvatarThumb({ member }: { member: AdminTeamMemberDTO }) {
  const theme = getAvatarThemeConfig(member.avatarTheme);

  if (member.photo.url) {
    return (
      <div className="relative w-11 h-11 rounded-xl overflow-hidden border border-slate-700/80 shrink-0 bg-slate-900">
        <Image
          src={member.photo.url}
          alt={member.fullName}
          fill
          sizes="44px"
          unoptimized={!isNextOptimizableImage(member.photo.url)}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'w-11 h-11 rounded-xl border flex items-center justify-center text-xs font-extrabold tracking-wider uppercase shrink-0',
        theme.gradientClass,
        theme.ringClass,
        theme.textClass
      )}
    >
      {member.initials}
    </div>
  );
}

const DEPT_BADGE_CLASSES: Record<AdminTeamMemberDTO['department'], string> = {
  Leadership: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Development: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  Design: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  Marketing: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

export function TeamMembersList({ members }: TeamMembersListProps) {
  const [optimisticMembers, applyOptimisticToggle] = useOptimistic(
    members,
    (state: AdminTeamMemberDTO[], toggledId: string) =>
      state.map((m) =>
        m.id === toggledId ? { ...m, isVisible: !m.isVisible } : m
      )
  );

  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<AdminTeamMemberDTO | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  if (optimisticMembers.length === 0) {
    return (
      <EmptyState
        title="No team members yet"
        description="Create profiles for your leadership, engineers, and designers to showcase them on the public website."
        icon={Users}
        action={
          <Link
            href="/dashboard/team/new"
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-white text-xs sm:text-sm font-semibold shadow-lg shadow-blue-600/25 hover:from-blue-600 hover:to-blue-500 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add your first team member</span>
          </Link>
        }
      />
    );
  }

  function handleToggleVisibility(member: AdminTeamMemberDTO) {
    startTransition(async () => {
      applyOptimisticToggle(member.id);
      const res = await toggleTeamVisibility(member.id);
      if (res.success) {
        toast.success(res.message);
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleMove(id: string, direction: 'up' | 'down') {
    startTransition(async () => {
      const res = await moveTeamMember(id, direction);
      if (!res.success) {
        toast.error(res.message);
      }
    });
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await deleteTeamMember(deleteTarget.id);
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
      <div className="hidden md:block">
        <DataTableShell
          columns={[
            { key: 'order', header: 'Order', className: 'w-28' },
            { key: 'member', header: 'Member' },
            { key: 'department', header: 'Department' },
            { key: 'tag', header: 'Specialty Tag' },
            { key: 'status', header: 'Status' },
            { key: 'actions', header: 'Actions', className: 'text-right' },
          ]}
        >
          {optimisticMembers.map((member, index) => {
            const isFirst = index === 0;
            const isLast = index === optimisticMembers.length - 1;

            return (
              <tr
                key={member.id}
                className="hover:bg-white/[0.02] transition-colors"
              >
                {/* Order + Up/Down */}
                <td className="px-5 py-4">
                  <div className="inline-flex items-center gap-1.5">
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={isPending || isFirst}
                        onClick={() => handleMove(member.id, 'up')}
                        aria-label={`Move ${member.fullName} up`}
                        className="w-6 h-6 rounded-md border border-console-border bg-console-surface hover:bg-white/[0.06] text-slate-300 inline-flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                      >
                        <ArrowUp className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isPending || isLast}
                        onClick={() => handleMove(member.id, 'down')}
                        aria-label={`Move ${member.fullName} down`}
                        className="w-6 h-6 rounded-md border border-console-border bg-console-surface hover:bg-white/[0.06] text-slate-300 inline-flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                      >
                        <ArrowDown className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-slate-800/80 text-xs font-mono font-semibold text-slate-300">
                      #{member.order}
                    </span>
                  </div>
                </td>

                {/* Member / Photo */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3.5 min-w-[200px]">
                    <MemberAvatarThumb member={member} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">
                        {member.fullName}
                      </p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {member.roleTitle}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Department Badge */}
                <td className="px-5 py-4">
                  <span
                    className={cn(
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap',
                      DEPT_BADGE_CLASSES[member.department]
                    )}
                  >
                    {member.department}
                  </span>
                </td>

                {/* Tag */}
                <td className="px-5 py-4 max-w-[220px]">
                  {member.specialtyTag ? (
                    <span className="text-xs text-slate-300 line-clamp-1">
                      {member.specialtyTag}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-600">—</span>
                  )}
                </td>

                {/* Optimistic Visibility Toggle */}
                <td className="px-5 py-4">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggleVisibility(member)}
                    aria-label={
                      member.isVisible
                        ? `Hide ${member.fullName} from public site`
                        : `Show ${member.fullName} on public site`
                    }
                    className="group inline-flex items-center gap-2 rounded-full cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <StatusBadge
                      variant={member.isVisible ? 'active' : 'inactive'}
                      label={member.isVisible ? 'Visible' : 'Hidden'}
                    />
                    {member.isVisible ? (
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
                </td>

                {/* Actions */}
                <td className="px-5 py-4 text-right">
                  <div className="inline-flex items-center justify-end gap-2">
                    {member.isVisible && (
                      <a
                        href={`/team/${encodeURIComponent(member.slug || member.id)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${member.fullName} public profile`}
                        className="h-8 px-2.5 rounded-lg border border-console-border bg-console-surface hover:bg-white/[0.06] text-xs font-semibold text-blue-300 inline-flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                      >
                        <ExternalLink
                          className="w-3.5 h-3.5"
                          aria-hidden="true"
                        />
                        <span>View</span>
                      </a>
                    )}

                    <Link
                      href={`/dashboard/team/${member.id}/edit`}
                      className="h-8 px-3 rounded-lg border border-console-border bg-console-surface hover:bg-white/[0.06] text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(member)}
                      aria-label={`Delete ${member.fullName}`}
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

      {/* Mobile Stacked Cards */}
      <div className="md:hidden flex flex-col gap-3.5">
        {optimisticMembers.map((member, index) => {
          const isFirst = index === 0;
          const isLast = index === optimisticMembers.length - 1;

          return (
            <div
              key={member.id}
              className="rounded-2xl border border-console-border bg-console-card/90 p-4 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <MemberAvatarThumb member={member} />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">
                      {member.fullName}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {member.roleTitle}
                    </p>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded-md bg-slate-800/80 text-xs font-mono font-semibold text-slate-300 shrink-0">
                  #{member.order}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                    DEPT_BADGE_CLASSES[member.department]
                  )}
                >
                  {member.department}
                </span>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggleVisibility(member)}
                  className="inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <StatusBadge
                    variant={member.isVisible ? 'active' : 'inactive'}
                    label={member.isVisible ? 'Visible' : 'Hidden'}
                  />
                </button>

                {member.specialtyTag && (
                  <span className="text-xs text-slate-400 truncate">
                    • {member.specialtyTag}
                  </span>
                )}
              </div>

              <div className="pt-3 border-t border-console-border flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isPending || isFirst}
                    onClick={() => handleMove(member.id, 'up')}
                    aria-label={`Move ${member.fullName} up`}
                    className="h-8 w-8 rounded-lg border border-console-border bg-console-surface text-slate-300 inline-flex items-center justify-center disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending || isLast}
                    onClick={() => handleMove(member.id, 'down')}
                    aria-label={`Move ${member.fullName} down`}
                    className="h-8 w-8 rounded-lg border border-console-border bg-console-surface text-slate-300 inline-flex items-center justify-center disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="inline-flex items-center gap-2">
                  {member.isVisible && (
                    <a
                      href={`/team/${encodeURIComponent(member.slug || member.id)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${member.fullName} public profile`}
                      className="h-8 px-2.5 rounded-lg border border-console-border bg-console-surface text-xs font-semibold text-blue-300 inline-flex items-center gap-1"
                    >
                      <ExternalLink
                        className="w-3.5 h-3.5"
                        aria-hidden="true"
                      />
                      <span>View</span>
                    </a>
                  )}

                  <Link
                    href={`/dashboard/team/${member.id}/edit`}
                    className="h-8 px-3 rounded-lg border border-console-border bg-console-surface text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(member)}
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
        title="Delete Team Member"
        description={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.fullName}"? Their uploaded Cloudinary photo will also be deleted.`
            : ''
        }
        confirmLabel="Delete Member"
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}

