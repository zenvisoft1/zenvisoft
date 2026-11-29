'use client';

import React, { useActionState, useEffect, useRef } from 'react';
import { Loader2, Send, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import {
  submitContactAction,
  type ContactActionResult,
} from '@/app/actions/contact';
import { Button } from '@/components/ui/Button';

const INITIAL_STATE: ContactActionResult = {
  success: false,
  message: '',
};

const SERVICE_OPTIONS = [
  'SaaS Development',
  'Web Development (Next.js)',
  'Mobile App Development',
  'AI & Automation Solutions',
  'UX/UI Product Design',
  'DevOps & Cloud Infrastructure',
];

const BUDGET_OPTIONS = [
  '$5k - $10k',
  '$10k - $25k',
  '$25k - $50k',
  '$50k - $100k',
  '$100k+',
];

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(
    submitContactAction,
    INITIAL_STATE
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state.message) return;

    if (state.success) {
      toast.success(state.message);
      formRef.current?.reset();
    } else {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-6"
      noValidate
    >
      <h3 className="text-xl font-bold text-zinc-900">
        Send us a project message
      </h3>

      {/* Hidden Honeypot Field for Bot Protection */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Full Name */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-name"
            className="text-xs font-semibold text-zinc-700"
          >
            Full Name <span className="text-[#01163B]">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            placeholder="John Doe"
            aria-invalid={Boolean(state.errors?.name)}
            aria-describedby={state.errors?.name ? 'error-name' : undefined}
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20"
          />
          {state.errors?.name?.[0] && (
            <p id="error-name" className="text-xs text-red-600">
              {state.errors.name[0]}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-email"
            className="text-xs font-semibold text-zinc-700"
          >
            Email Address <span className="text-[#01163B]">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            placeholder="john@company.com"
            aria-invalid={Boolean(state.errors?.email)}
            aria-describedby={state.errors?.email ? 'error-email' : undefined}
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20"
          />
          {state.errors?.email?.[0] && (
            <p id="error-email" className="text-xs text-red-600">
              {state.errors.email[0]}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Service Needed */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-service"
            className="text-xs font-semibold text-zinc-700"
          >
            Service Needed <span className="text-[#01163B]">*</span>
          </label>
          <select
            id="contact-service"
            name="service"
            defaultValue={SERVICE_OPTIONS[0]}
            required
            aria-invalid={Boolean(state.errors?.service)}
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20"
          >
            {SERVICE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Project Budget */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-budget"
            className="text-xs font-semibold text-zinc-700"
          >
            Project Budget
          </label>
          <select
            id="contact-budget"
            name="budget"
            defaultValue="$25k - $50k"
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20"
          >
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Optional Phone */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-phone"
          className="text-xs font-semibold text-zinc-700"
        >
          Phone / WhatsApp Number (Optional)
        </label>
        <input
          id="contact-phone"
          name="phone"
          type="tel"
          placeholder="+1 (555) 000-0000"
          className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20"
        />
      </div>

      {/* Project Details / Message */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-message"
          className="text-xs font-semibold text-zinc-700"
        >
          Project Details <span className="text-[#01163B]">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={4}
          placeholder="Tell us about your project goals, scope, timeline, and tech preferences..."
          aria-invalid={Boolean(state.errors?.message)}
          aria-describedby={state.errors?.message ? 'error-message' : undefined}
          className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20 resize-none"
        />
        {state.errors?.message?.[0] && (
          <p id="error-message" className="text-xs text-red-600">
            {state.errors.message[0]}
          </p>
        )}
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        variant="gradient"
        size="lg"
        disabled={isPending}
        fullWidth
      >
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Sending project details...</span>
          </>
        ) : (
          <>
            <span>Send project details</span>
            <Send className="w-4 h-4 ml-1" aria-hidden="true" />
          </>
        )}
      </Button>

      {/* Privacy & NDA Note */}
      <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-500 pt-1">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
        <span>No spam. NDA available on request.</span>
      </div>
    </form>
  );
}

export default ContactForm;

