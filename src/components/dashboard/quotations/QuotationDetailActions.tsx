'use client';

import React, { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Archive,
  ArchiveRestore,
  Check,
  Copy,
  Loader2,
  Mail,
  Save,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  deleteQuotation,
  markQuotationRead,
  saveQuotationNotes,
  toggleQuotationArchived,
  updateQuotationStatus,
} from '@/app/actions/quotations';
import { ConfirmDialog, StatusBadge } from '@/components/dashboard';
import { WhatsappIcon } from '@/components/ui/SocialIcons';
import type { QuotationDTO } from '@/lib/data/inbox';
import { formatFullDateTime } from '@/lib/time';
import type { QuotationStatus } from '@/types';

const STATUS_OPTIONS: ReadonlyArray<{ value: QuotationStatus; label: string }> =
  [
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'in_discussion', label: 'In Discussion' },
    { value: 'won', label: 'Won' },
    { value: 'lost', label: 'Lost' },
  ];

export function QuotationDetailActions({
  quotation,
}: {
  quotation: QuotationDTO;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<QuotationStatus>(quotation.status);
  const [notes, setNotes] = useState<string>(quotation.adminNotes);
  const [copied, setCopied] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const readUpdateStarted = useRef(false);

  const [isUpdatingStatus, startStatusTransition] = useTransition();
  const [isSavingNotes, startNotesTransition] = useTransition();
  const [isArchiving, startArchiveTransition] = useTransition();
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (quotation.isRead || readUpdateStarted.current) return;
    readUpdateStarted.current = true;

    void markQuotationRead(quotation.id)
      .then((result) => {
        if (!result.success) {
          toast.error(result.message);
        }
      })
      .catch(() => {
        toast.error('Unable to update read status.');
      });
  }, [quotation.id, quotation.isRead]);

  const phoneDigits = quotation.phone.replace(/\D/g, '');
  const whatsAppHref =
    phoneDigits.length >= 7
      ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
          `Hello ${quotation.fullName}, thank you for contacting Zenvisoft regarding ${quotation.service}. We reviewed your requirements and would love to discuss next steps.`
        )}`
      : null;

  const mailtoHref = `mailto:${encodeURIComponent(
    quotation.email
  )}?subject=${encodeURIComponent('Re: Your request to Zenvisoft')}`;

  function handleStatusChange(nextStatus: QuotationStatus) {
    setStatus(nextStatus);
    startStatusTransition(async () => {
      const res = await updateQuotationStatus(quotation.id, nextStatus);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleSaveNotes() {
    startNotesTransition(async () => {
      const res = await saveQuotationNotes(quotation.id, notes);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(quotation.email);
      setCopied(true);
      toast.success('Client email copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Unable to copy email.');
    }
  }

  function handleToggleArchive() {
    startArchiveTransition(async () => {
      const res = await toggleQuotationArchived(quotation.id);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      const res = await deleteQuotation(quotation.id);
      if (res.success) {
        toast.success(res.message);
        router.push('/dashboard/quotations');
        router.refresh();
      } else {
        toast.error(res.message);
      }
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <aside className="space-y-5">
      {/* Pipeline Status Card */}
      <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white">Pipeline Status</h2>
          <StatusBadge variant={status} />
        </div>

        <div>
          <label htmlFor="quotation-status-select" className="sr-only">
            Quotation status
          </label>
          <select
            id="quotation-status-select"
            value={status}
            disabled={isUpdatingStatus}
            onChange={(e) =>
              handleStatusChange(e.target.value as QuotationStatus)
            }
            className="h-11 w-full rounded-xl border border-slate-800 bg-[#071430] px-3.5 text-sm text-white focus:outline-none focus:border-blue-500 cursor-pointer disabled:opacity-50"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="bg-[#071430] text-white"
              >
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {quotation.statusUpdatedAt && (
          <p className="text-[11px] text-slate-400">
            Last updated:{' '}
            <span suppressHydrationWarning>
              {formatFullDateTime(quotation.statusUpdatedAt)}
            </span>
          </p>
        )}
      </div>

      {/* Quick Actions Card */}
      <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 space-y-2.5">
        <h2 className="text-sm font-bold text-white mb-3">Quick Actions</h2>

        <a
          href={mailtoHref}
          className="w-full h-10 px-4 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] hover:from-blue-600 hover:to-blue-500 text-xs font-semibold text-white inline-flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition-all"
        >
          <Mail className="w-4 h-4" aria-hidden="true" />
          <span>Reply by email</span>
        </a>

        {whatsAppHref && (
          <a
            href={whatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-10 px-4 rounded-xl border border-emerald-500/30 bg-emerald-500/15 hover:bg-emerald-500/25 text-xs font-semibold text-emerald-200 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <WhatsappIcon className="w-4 h-4" />
            <span>Reply on WhatsApp</span>
          </a>
        )}

        <button
          type="button"
          onClick={() => void handleCopyEmail()}
          className="w-full h-10 px-4 rounded-xl border border-console-border bg-console-surface hover:bg-white/[0.06] text-xs font-semibold text-slate-200 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {copied ? (
            <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{copied ? 'Email copied' : 'Copy email'}</span>
        </button>

        <div className="pt-2 border-t border-console-border flex items-center gap-2">
          <button
            type="button"
            disabled={isArchiving}
            onClick={handleToggleArchive}
            className="flex-1 h-9 px-3 rounded-xl border border-console-border bg-console-surface hover:bg-white/[0.06] text-xs font-semibold text-slate-300 inline-flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {quotation.isArchived ? (
              <>
                <ArchiveRestore className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Unarchive</span>
              </>
            ) : (
              <>
                <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Archive</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="h-9 px-3.5 rounded-xl border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-300 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Internal Admin Notes */}
      <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 space-y-3">
        <label
          htmlFor="quotation-admin-notes"
          className="block text-sm font-bold text-white"
        >
          Internal Notes
        </label>
        <textarea
          id="quotation-admin-notes"
          value={notes}
          maxLength={5000}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Private call notes, scope discussion, or follow-up dates..."
          className="w-full min-h-[130px] rounded-xl border border-slate-800 bg-[#071430] p-3.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 resize-y"
        />
        <button
          type="button"
          disabled={isSavingNotes}
          onClick={handleSaveNotes}
          className="w-full h-10 px-4 rounded-xl border border-blue-500/30 bg-blue-500/15 hover:bg-blue-500/25 text-xs font-semibold text-blue-200 inline-flex items-center justify-center gap-2 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {isSavingNotes ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{isSavingNotes ? 'Saving...' : 'Save Notes'}</span>
        </button>
      </div>

      <ConfirmDialog
        isOpen={deleteOpen}
        title="Delete Quotation"
        description={`Are you sure you want to permanently delete the quotation request from "${quotation.fullName}"? This cannot be undone.`}
        confirmLabel="Delete Quotation"
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteOpen(false)}
      />
    </aside>
  );
}

