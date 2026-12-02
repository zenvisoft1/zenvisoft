'use client';

import React, { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Archive,
  ArchiveRestore,
  ChevronDown,
  Mail,
  MailCheck,
  MailOpen,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  deleteMessage,
  markMessageRead,
  toggleMessageArchived,
} from '@/app/actions/messages';
import { ConfirmDialog, EmptyState, StatusBadge } from '@/components/dashboard';
import type { MessageDTO } from '@/lib/data/inbox';
import { formatFullDateTime, formatRelativeTime } from '@/lib/time';
import { cn } from '@/lib/utils';

export interface MessagesListProps {
  messages: MessageDTO[];
  initialSelectedId?: string;
}

export function MessagesList({
  messages,
  initialSelectedId,
}: MessagesListProps) {
  const router = useRouter();
  const [expandedId, setExpandedId] = useState<string | null>(
    initialSelectedId ?? null
  );
  const [deleteTarget, setDeleteTarget] = useState<MessageDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!initialSelectedId) return;
    const target = messages.find((m) => m.id === initialSelectedId);
    if (target && !target.isRead) {
      startTransition(async () => {
        await markMessageRead(target.id, true);
        router.refresh();
      });
    }
  }, [initialSelectedId, messages, router]);

  if (messages.length === 0) {
    return (
      <EmptyState
        title="No messages in this view"
        description="Direct questions submitted via the secondary contact form will appear here."
        icon={Mail}
      />
    );
  }

  function handleToggleExpand(msg: MessageDTO) {
    const willOpen = expandedId !== msg.id;
    setExpandedId(willOpen ? msg.id : null);

    if (willOpen && !msg.isRead) {
      startTransition(async () => {
        await markMessageRead(msg.id, true);
        router.refresh();
      });
    }
  }

  function handleMarkReadState(msg: MessageDTO, nextRead: boolean) {
    startTransition(async () => {
      const res = await markMessageRead(msg.id, nextRead);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleToggleArchive(msg: MessageDTO) {
    startTransition(async () => {
      const res = await toggleMessageArchived(msg.id);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await deleteMessage(deleteTarget.id);
      if (res.success) {
        toast.success(res.message);
        setDeleteTarget(null);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        {messages.map((msg) => {
          const isOpen = expandedId === msg.id;
          const replyHref = `mailto:${encodeURIComponent(
            msg.email
          )}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`;

          return (
            <div
              key={msg.id}
              className={cn(
                'rounded-2xl border transition-colors overflow-hidden',
                !msg.isRead
                  ? 'border-blue-500/35 bg-blue-500/[0.05]'
                  : 'border-console-border bg-console-card/85'
              )}
            >
              {/* Summary Header Button */}
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => handleToggleExpand(msg)}
                className="w-full p-4 sm:p-5 flex items-start sm:items-center justify-between gap-4 text-left hover:bg-white/[0.02] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  {!msg.isRead ? (
                    <span
                      aria-label="Unread message"
                      className="mt-1.5 w-2.5 h-2.5 rounded-full bg-blue-400 shadow-sm shadow-blue-400/70 shrink-0"
                    />
                  ) : (
                    <span className="mt-1.5 w-2.5 h-2.5 shrink-0" />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'text-sm truncate',
                          !msg.isRead
                            ? 'font-bold text-white'
                            : 'font-semibold text-slate-200'
                        )}
                      >
                        {msg.subject}
                      </span>
                      <StatusBadge
                        variant={msg.isRead ? 'read' : 'unread'}
                      />
                    </div>

                    <p className="text-xs text-slate-400 truncate mt-1">
                      {msg.name} ({msg.email})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    suppressHydrationWarning
                    className="text-xs text-slate-400 hidden sm:inline"
                  >
                    {formatRelativeTime(msg.createdAt)}
                  </span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-slate-400 transition-transform duration-200',
                      isOpen && 'rotate-180 text-white'
                    )}
                    aria-hidden="true"
                  />
                </div>
              </button>

              {/* Expandable Detail View */}
              {isOpen && (
                <div className="px-5 pb-5 pt-3 border-t border-console-border space-y-4 bg-console-surface/50">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span>
                      From <strong className="text-slate-200">{msg.name}</strong>{' '}
                      &lt;{msg.email}&gt;
                    </span>
                    <span suppressHydrationWarning>
                      {formatFullDateTime(msg.createdAt)}
                    </span>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#040d21] p-4">
                    <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                      {msg.message}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={replyHref}
                        className="h-9 px-4 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] hover:from-blue-600 hover:to-blue-500 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-all"
                      >
                        <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Reply by email</span>
                      </a>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleMarkReadState(msg, !msg.isRead)}
                        className="h-9 px-3.5 rounded-xl border border-console-border bg-console-card hover:bg-console-card-hover text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {msg.isRead ? (
                          <>
                            <MailOpen className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Mark as unread</span>
                          </>
                        ) : (
                          <>
                            <MailCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Mark as read</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleToggleArchive(msg)}
                        className="h-9 px-3.5 rounded-xl border border-console-border bg-console-card hover:bg-console-card-hover text-xs font-semibold text-slate-300 inline-flex items-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        {msg.isArchived ? (
                          <>
                            <ArchiveRestore
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>Unarchive</span>
                          </>
                        ) : (
                          <>
                            <Archive
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span>Archive</span>
                          </>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(msg)}
                      className="h-9 px-3.5 rounded-xl border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-300 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Message"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.subject}" from ${deleteTarget.name}?`
            : ''
        }
        confirmLabel="Delete Message"
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
