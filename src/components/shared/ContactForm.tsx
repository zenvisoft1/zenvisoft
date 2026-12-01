'use client';

import React, { useActionState, useEffect, useState } from 'react';
import { ChevronDown, Loader2, Send, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import {
  submitContactAction,
  type ContactActionResult,
} from '@/app/actions/contact';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const INITIAL_STATE: ContactActionResult = {
  success: false,
  message: '',
};

const SERVICE_OPTIONS = [
  'Custom Web Application Development',
  'Mobile App Development (iOS & Android)',
  'SaaS Product Development',
  'AI & Process Automation',
  'UI/UX Design',
  'E-commerce Development',
  'Dedicated Development Team',
  'Other / Not sure yet',
];

const BUDGET_OPTIONS = [
  'Under $5,000',
  '$5,000 – $15,000',
  '$15,000 – $50,000',
  '$50,000+',
  'Not sure yet, need guidance',
];

const TIMELINE_OPTIONS = [
  'ASAP (within 2 weeks)',
  '1–3 months',
  '3–6 months',
  'Flexible',
];

const BASE_FIELD_CLASS =
  'w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 text-sm placeholder:text-zinc-400 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20 focus-visible:outline-none focus-visible:border-[#01163B] focus-visible:ring-2 focus-visible:ring-[#01163B]/30 transition-colors';

const INPUT_CLASS = `${BASE_FIELD_CLASS} h-12 text-zinc-900 truncate`;

interface SelectFieldProps {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  options: string[];
  required?: boolean;
  defaultValue?: string;
  error?: string;
}

function SelectField({
  id,
  name,
  label,
  placeholder,
  options,
  required = false,
  defaultValue = '',
  error,
}: SelectFieldProps) {
  const [selected, setSelected] = useState<string>(defaultValue);
  const errorId = `error-${name}`;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-semibold text-zinc-700">
        {label} {required && <span className="text-[#01163B]">*</span>}
      </label>
      <div className="relative">
        <select
          id={id}
          name={name}
          required={required}
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            BASE_FIELD_CLASS,
            'h-12 pr-10 appearance-none truncate cursor-pointer',
            selected === '' ? 'text-zinc-400' : 'text-zinc-900'
          )}
        >
          <option value="" disabled className="text-zinc-400">
            {placeholder}
          </option>
          {options.map((opt) => (
            <option key={opt} value={opt} className="text-zinc-900">
              {opt}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400"
          aria-hidden="true"
        />
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export interface ContactFormProps {
  serviceOptions?: string[];
  initialService?: string;
}

export function ContactForm({
  serviceOptions,
  initialService = '',
}: ContactFormProps = {}) {
  const [state, formAction, isPending] = useActionState(
    submitContactAction,
    INITIAL_STATE
  );
  const [renderCycle, setRenderCycle] = useState(0);

  const resolvedServiceOptions =
    serviceOptions && serviceOptions.length > 0
      ? serviceOptions
      : SERVICE_OPTIONS;

  useEffect(() => {
    if (!state.message) return;

    setRenderCycle((prev) => prev + 1);

    if (state.success) {
      toast.success(state.message);
    } else {
      toast.error(state.message);
    }
  }, [state]);

  const values = state.success ? undefined : state.values;

  return (
    <form
      key={renderCycle}
      action={formAction}
      className="flex flex-col gap-6"
      noValidate
    >
      <div className="flex flex-col gap-1.5">
        <h3 className="text-xl font-bold text-zinc-900">
          Tell us about your idea
        </h3>
        <p className="text-xs sm:text-sm text-zinc-500">
          Fill in the details below and our team will respond within 24 hours.
        </p>
      </div>

      {/* Hidden Honeypot Field */}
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

      {/* Row 1: Full Name + Work Email (2 columns on md+, 1 on mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-fullName"
            className="text-xs font-semibold text-zinc-700"
          >
            Full Name <span className="text-[#01163B]">*</span>
          </label>
          <input
            id="contact-fullName"
            name="fullName"
            type="text"
            required
            defaultValue={values?.fullName ?? ''}
            placeholder="Jane Cooper"
            aria-invalid={Boolean(state.errors?.fullName)}
            aria-describedby={
              state.errors?.fullName ? 'error-fullName' : undefined
            }
            className={INPUT_CLASS}
          />
          {state.errors?.fullName?.[0] && (
            <p id="error-fullName" role="alert" className="text-xs text-red-600">
              {state.errors.fullName[0]}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-email"
            className="text-xs font-semibold text-zinc-700"
          >
            Work Email <span className="text-[#01163B]">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            defaultValue={values?.email ?? ''}
            placeholder="jane@company.com"
            aria-invalid={Boolean(state.errors?.email)}
            aria-describedby={state.errors?.email ? 'error-email' : undefined}
            className={INPUT_CLASS}
          />
          {state.errors?.email?.[0] && (
            <p id="error-email" role="alert" className="text-xs text-red-600">
              {state.errors.email[0]}
            </p>
          )}
        </div>
      </div>

      {/* Row 2: Company / Organization + Phone / WhatsApp (2 columns on md+) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-company"
            className="text-xs font-semibold text-zinc-700"
          >
            Company / Organization
          </label>
          <input
            id="contact-company"
            name="company"
            type="text"
            defaultValue={values?.company ?? ''}
            placeholder="Acme Inc."
            aria-invalid={Boolean(state.errors?.company)}
            aria-describedby={
              state.errors?.company ? 'error-company' : undefined
            }
            className={INPUT_CLASS}
          />
          {state.errors?.company?.[0] && (
            <p id="error-company" role="alert" className="text-xs text-red-600">
              {state.errors.company[0]}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="contact-phone"
            className="text-xs font-semibold text-zinc-700"
          >
            Phone / WhatsApp
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            defaultValue={values?.phone ?? ''}
            placeholder="+44 20 7946 0958"
            aria-invalid={Boolean(state.errors?.phone)}
            aria-describedby={state.errors?.phone ? 'error-phone' : undefined}
            className={INPUT_CLASS}
          />
          {state.errors?.phone?.[0] && (
            <p id="error-phone" role="alert" className="text-xs text-red-600">
              {state.errors.phone[0]}
            </p>
          )}
        </div>
      </div>

      {/* Row 3: Service Required (full width) */}
      <SelectField
        id="contact-service"
        name="service"
        label="Service Required"
        placeholder="Select a service"
        options={resolvedServiceOptions}
        required
        defaultValue={
          values?.service ?? (state.success ? '' : initialService)
        }
        error={state.errors?.service?.[0]}
      />

      {/* Row 4: Investment Range + Expected Timeline (2 columns on md+) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SelectField
          id="contact-budget"
          name="budget"
          label="Investment Range"
          placeholder="Select a range"
          options={BUDGET_OPTIONS}
          defaultValue={values?.budget ?? ''}
          error={state.errors?.budget?.[0]}
        />

        <SelectField
          id="contact-timeline"
          name="timeline"
          label="Expected Timeline"
          placeholder="When do you need it?"
          options={TIMELINE_OPTIONS}
          defaultValue={values?.timeline ?? ''}
          error={state.errors?.timeline?.[0]}
        />
      </div>

      {/* Row 5: Your Requirements textarea (full width, min-h-[140px], resize-none) */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="contact-details"
          className="text-xs font-semibold text-zinc-700"
        >
          Your Requirements <span className="text-[#01163B]">*</span>
        </label>
        <textarea
          id="contact-details"
          name="details"
          required
          defaultValue={values?.details ?? ''}
          placeholder="Tell us what you want to build, the problem it solves, who will use it, and any features or references you have in mind."
          aria-invalid={Boolean(state.errors?.details)}
          aria-describedby={state.errors?.details ? 'error-details' : undefined}
          className={cn(
            BASE_FIELD_CLASS,
            'py-3 text-zinc-900 min-h-[140px] resize-none'
          )}
        />
        {state.errors?.details?.[0] && (
          <p id="error-details" role="alert" className="text-xs text-red-600">
            {state.errors.details[0]}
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
            <span>Submitting...</span>
          </>
        ) : (
          <>
            <span>Get a Free Estimate</span>
            <Send className="w-4 h-4 ml-1" aria-hidden="true" />
          </>
        )}
      </Button>

      {/* Confidentiality & NDA Helper Text */}
      <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-500 pt-1">
        <ShieldCheck
          className="w-3.5 h-3.5 text-emerald-600 shrink-0"
          aria-hidden="true"
        />
        <span>Your information is confidential. NDA available on request.</span>
      </div>
    </form>
  );
}

export default ContactForm;
