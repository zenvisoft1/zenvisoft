'use client';

import React, { useActionState, useEffect, useRef, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Database, Loader2, MailOpen, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  deleteMessageAction,
  seedDefaultDataAction,
  toggleMessageReadAction,
  type ActionResult,
} from '@/app/actions/admin';

const INITIAL_RESULT: ActionResult = { success: false, message: '' };

export function SeedDatabaseButton() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSeed = () => {
    startTransition(async () => {
      const res = await seedDefaultDataAction();
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleSeed}
      disabled={isPending}
      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#01163B] text-white text-xs font-semibold hover:bg-[#092b6d] disabled:opacity-50 transition-colors cursor-pointer shadow-xs"
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Database className="w-4 h-4" />
      )}
      <span>{isPending ? 'Seeding data...' : 'Seed Default Website Data'}</span>
    </button>
  );
}

export function DeleteItemButton({
  id,
  action,
  label = 'Delete',
}: {
  id: string;
  action: (id: string) => Promise<ActionResult>;
  label?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    startTransition(async () => {
      const res = await action(id);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      aria-label={label}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200/70 disabled:opacity-50 transition-colors cursor-pointer"
    >
      {isPending ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Trash2 className="w-3.5 h-3.5" />
      )}
      <span>Delete</span>
    </button>
  );
}

export function AdminEntityForm({
  action,
  submitLabel = 'Save Item',
  redirectTo,
  resetOnSuccess = true,
  children,
}: {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
  submitLabel?: string;
  redirectTo?: string;
  resetOnSuccess?: boolean;
  children: React.ReactNode;
}) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_RESULT);
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!state.message) return;
    if (state.success) {
      toast.success(state.message);
      if (resetOnSuccess) {
        formRef.current?.reset();
      }
      if (redirectTo) {
        router.push(redirectTo);
      } else {
        router.refresh();
      }
    } else {
      toast.error(state.message);
    }
  }, [state, redirectTo, resetOnSuccess, router]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      {children}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#01163B] text-white text-sm font-semibold hover:bg-[#092b6d] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>{isPending ? 'Saving...' : submitLabel}</span>
        </button>
      </div>
    </form>
  );
}

export function MessageRowActions({
  id,
  isRead,
}: {
  id: string;
  isRead: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleToggle = () => {
    startTransition(async () => {
      const res = await toggleMessageReadAction(id, !isRead);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  const handleDelete = () => {
    if (!window.confirm('Delete this inquiry message?')) return;
    startTransition(async () => {
      const res = await deleteMessageAction(id);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 transition-colors cursor-pointer"
      >
        {isRead ? <MailOpen className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
        <span>{isRead ? 'Mark unread' : 'Mark read'}</span>
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 border border-red-200/70 transition-colors cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" />
        <span>Delete</span>
      </button>
    </div>
  );
}

