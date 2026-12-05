'use client';

import React, { useActionState, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MessageSquare, Send } from 'lucide-react';
import { toast } from 'sonner';
import { issueFormTokenAction } from '@/app/actions/form-token';
import {
  submitMessage,
  type MessageSubmissionState,
} from '@/app/actions/message';
import { Button } from '@/components/ui/Button';
import { WhatsappIcon } from '@/components/ui/SocialIcons';
import { cn } from '@/lib/utils';
import { getWhatsAppLink } from '@/lib/whatsapp';
import { useSiteSettings } from '@/providers/SettingsProvider';

const INITIAL_STATE: MessageSubmissionState = {
  success: false,
  message: '',
};

const FIELD_CLASS =
  'w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:outline-none focus:ring-0 focus:border-[#01163B] focus-visible:outline-none focus-visible:ring-0 focus-visible:border-[#01163B] transition-colors';

export function QuickMessageForm({
  initialFormToken = '',
}: {
  initialFormToken?: string;
}) {
  const { whatsappNumber, companyName } = useSiteSettings();
  const [state, formAction, isPending] = useActionState(
    submitMessage,
    INITIAL_STATE
  );
  const [renderCycle, setRenderCycle] = useState(0);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [formStartToken, setFormStartToken] =
    useState<string>(initialFormToken);

  useEffect(() => {
    let active = true;
    void issueFormTokenAction()
      .then((tok) => {
        if (active) setFormStartToken(tok);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!state.message) return;
    setRenderCycle((prev) => prev + 1);

    if (state.success) {
      setIsConfirmed(true);
      toast.success(state.message);
    } else {
      toast.error(state.message);
    }
  }, [state]);

  if (isConfirmed) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="py-8 px-4 text-center flex flex-col items-center gap-4"
      >
        <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
        </div>
        <div className="space-y-1.5 max-w-md">
          <h3 className="text-xl font-bold text-zinc-900">
            Thank you! We will reply within 24 hours.
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600">
            Your message is in our team inbox and we will follow up shortly.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1 w-full sm:w-auto">
          <a
            href={getWhatsAppLink(undefined, whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chat with ${companyName} on WhatsApp (opens in a new tab)`}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white text-xs sm:text-sm font-semibold shadow-md shadow-[#01163B]/20 hover:shadow-lg transition-all w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
          >
            <WhatsappIcon className="w-4 h-4 shrink-0" />
            <span>Chat on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => {
              setIsConfirmed(false);
              void issueFormTokenAction()
                .then((tok) => setFormStartToken(tok))
                .catch(() => undefined);
            }}
            className="h-11 px-5 rounded-full border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700 transition-colors cursor-pointer w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  const values = state.values;
  const errors = state.fieldErrors;

  return (
    <form
      key={renderCycle}
      action={formAction}
      className="flex flex-col gap-5"
      noValidate
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#01163B]/10 border border-[#01163B]/15 text-[#01163B] flex items-center justify-center shrink-0 mt-0.5">
          <MessageSquare className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-900">
            Just have a quick question?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
            Send a brief note to our team without filling out a full estimate request.
          </p>
        </div>
      </div>

      <input
        type="hidden"
        name="formStartToken"
        value={formStartToken}
        readOnly
      />

      {/* Hidden Honeypot Field */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="quick-msg-website">Website</label>
        <input
          id="quick-msg-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quick-msg-name"
            className="text-xs font-semibold text-zinc-700"
          >
            Your Name <span className="text-[#01163B]">*</span>
          </label>
          <input
            id="quick-msg-name"
            name="name"
            type="text"
            required
            defaultValue={values?.name ?? ''}
            placeholder="Jane Cooper"
            aria-invalid={Boolean(errors?.name)}
            aria-describedby={errors?.name ? 'error-msg-name' : undefined}
            className={cn(FIELD_CLASS, 'h-11 truncate')}
          />
          {errors?.name?.[0] && (
            <p id="error-msg-name" role="alert" className="text-xs text-red-600">
              {errors.name[0]}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quick-msg-email"
            className="text-xs font-semibold text-zinc-700"
          >
            Email Address <span className="text-[#01163B]">*</span>
          </label>
          <input
            id="quick-msg-email"
            name="email"
            type="email"
            required
            defaultValue={values?.email ?? ''}
            placeholder="jane@company.com"
            aria-invalid={Boolean(errors?.email)}
            aria-describedby={errors?.email ? 'error-msg-email' : undefined}
            className={cn(FIELD_CLASS, 'h-11 truncate')}
          />
          {errors?.email?.[0] && (
            <p id="error-msg-email" role="alert" className="text-xs text-red-600">
              {errors.email[0]}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quick-msg-subject"
            className="text-xs font-semibold text-zinc-700"
          >
            Subject <span className="text-[#01163B]">*</span>
          </label>
          <input
            id="quick-msg-subject"
            name="subject"
            type="text"
            required
            defaultValue={values?.subject ?? ''}
            placeholder="Partnership or technical question"
            aria-invalid={Boolean(errors?.subject)}
            aria-describedby={errors?.subject ? 'error-msg-subject' : undefined}
            className={cn(FIELD_CLASS, 'h-11 truncate')}
          />
          {errors?.subject?.[0] && (
            <p
              id="error-msg-subject"
              role="alert"
              className="text-xs text-red-600"
            >
              {errors.subject[0]}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="quick-msg-body"
          className="text-xs font-semibold text-zinc-700"
        >
          Message <span className="text-[#01163B]">*</span>
        </label>
        <textarea
          id="quick-msg-body"
          name="message"
          required
          maxLength={2000}
          defaultValue={values?.message ?? ''}
          placeholder="How can our team help?"
          aria-invalid={Boolean(errors?.message)}
          aria-describedby={errors?.message ? 'error-msg-body' : undefined}
          className={cn(FIELD_CLASS, 'py-3 min-h-[110px] resize-none')}
        />
        {errors?.message?.[0] && (
          <p id="error-msg-body" role="alert" className="text-xs text-red-600">
            {errors.message[0]}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          variant="outline"
          size="md"
          disabled={isPending}
          className="border-[#01163B] text-[#01163B] hover:bg-[#01163B] hover:text-white"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <span>Send Quick Message</span>
              <Send className="w-3.5 h-3.5 ml-1" aria-hidden="true" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

