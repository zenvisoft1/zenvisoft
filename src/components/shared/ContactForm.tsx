'use client';

import React, { useActionState, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Loader2,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  submitQuotation,
  type QuotationFormValues,
  type QuotationSubmissionState,
} from '@/app/actions/contact';
import { issueFormTokenAction } from '@/app/actions/form-token';
import { Button } from '@/components/ui/Button';
import { WhatsappIcon } from '@/components/ui/SocialIcons';
import { cn } from '@/lib/utils';
import {
  publicQuotationSubmissionSchema,
} from '@/lib/validations/quotation';
import { getWhatsAppLink } from '@/lib/whatsapp';
import { useSiteSettings } from '@/providers/SettingsProvider';

const INITIAL_STATE: QuotationSubmissionState = {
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

const FIELD_ORDER: Array<keyof QuotationFormValues> = [
  'fullName',
  'email',
  'company',
  'phone',
  'service',
  'budget',
  'timeline',
  'referenceLink',
  'details',
];

const FIELD_DOM_IDS: Partial<Record<keyof QuotationFormValues, string>> = {
  fullName: 'contact-fullName',
  email: 'contact-email',
  company: 'contact-company',
  phone: 'contact-phone',
  service: 'contact-service',
  budget: 'contact-budget',
  timeline: 'contact-timeline',
  referenceLink: 'contact-referenceLink',
  details: 'contact-details',
};

const LABEL_CLASS = 'text-[13px] font-medium text-gray-800';

const BASE_FIELD_CLASS =
  'w-full bg-white border border-zinc-200 rounded-xl px-4 text-[15px] text-zinc-900 placeholder:text-gray-400 outline-none focus:outline-none focus:border-[#01163B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]/25 disabled:bg-zinc-50 disabled:text-zinc-500 disabled:cursor-not-allowed transition-colors';

const INPUT_CLASS = `${BASE_FIELD_CLASS} h-12 truncate`;

function sanitizeTimezoneClient(raw?: string): string {
  if (!raw) return '';
  return raw.replace(/[^A-Za-z0-9/_+-]/g, '').slice(0, 64);
}

type FieldErrorsMap = Partial<Record<keyof QuotationFormValues, string>>;

interface SelectFieldProps {
  id: string;
  name: keyof QuotationFormValues;
  label: string;
  placeholder: string;
  options: string[];
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  disabled?: boolean;
  helperText?: string;
  error?: string;
}

function SelectField({
  id,
  name,
  label,
  placeholder,
  options,
  required = false,
  value,
  onChange,
  onBlur,
  disabled = false,
  helperText,
  error,
}: SelectFieldProps) {
  const helperId = helperText ? `helper-${name}` : undefined;
  const errorId = error ? `error-${name}` : undefined;
  const describedBy =
    [helperId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5 min-w-0">
      <label htmlFor={id} className={LABEL_CLASS}>
        {label} {required && <span className="text-[#01163B]">*</span>}
      </label>
      <div className="relative">
        <select
          id={id}
          name={name}
          required={required}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(
            BASE_FIELD_CLASS,
            'h-12 pr-10 appearance-none truncate cursor-pointer',
            value === '' ? 'text-gray-400' : 'text-zinc-900',
            error && 'border-red-500 focus:border-red-600 focus-visible:ring-red-500/20'
          )}
        >
          <option value="" disabled className="text-gray-400">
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
      {helperText && (
        <p id={helperId} className="text-xs text-zinc-500">
          {helperText}
        </p>
      )}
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
  initialFormToken?: string;
}

export function ContactForm({
  serviceOptions,
  initialService = '',
  initialFormToken = '',
}: ContactFormProps = {}) {
  const { whatsappNumber, companyName } = useSiteSettings();
  const [state, formAction, isPending] = useActionState(
    submitQuotation,
    INITIAL_STATE
  );
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [formStartToken, setFormStartToken] =
    useState<string>(initialFormToken);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(initialService);
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');
  const [referenceLink, setReferenceLink] = useState('');
  const [timezone, setTimezone] = useState('');
  const [details, setDetails] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrorsMap>({});

  const formRef = useRef<HTMLFormElement | null>(null);

  const resolvedServiceOptions =
    serviceOptions && serviceOptions.length > 0
      ? serviceOptions
      : SERVICE_OPTIONS;

  // Detect visitor timezone and refresh signed start token on mount
  useEffect(() => {
    let active = true;

    try {
      const resolvedTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setTimezone(sanitizeTimezoneClient(resolvedTz));
    } catch {
      // Ignore environments without Intl timezone support
    }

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
    setService(initialService);
  }, [initialService]);

  const scrollToFirstError = (errorsObj: FieldErrorsMap) => {
    const firstKey = FIELD_ORDER.find((key) => Boolean(errorsObj[key]));
    if (!firstKey) return;
    const domId = FIELD_DOM_IDS[firstKey];
    if (!domId) return;
    const el = document.getElementById(domId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus({ preventScroll: true });
    }
  };

  // Sync Server Action result
  useEffect(() => {
    if (!state.message) return;

    if (state.success) {
      setIsConfirmed(true);
      setFieldErrors({});
      toast.success(state.message);
    } else {
      if (state.values) {
        setFullName(state.values.fullName);
        setEmail(state.values.email);
        setCompany(state.values.company);
        setPhone(state.values.phone);
        setService(state.values.service);
        setBudget(state.values.budget);
        setTimeline(state.values.timeline);
        setReferenceLink(state.values.referenceLink);
        setDetails(state.values.details);
      }

      if (state.fieldErrors) {
        const mapped: FieldErrorsMap = {};
        for (const [k, msgs] of Object.entries(state.fieldErrors)) {
          if (msgs && msgs[0]) {
            mapped[k as keyof QuotationFormValues] = msgs[0];
          }
        }
        setFieldErrors(mapped);
        requestAnimationFrame(() => scrollToFirstError(mapped));
      }

      toast.error(state.message);
    }
  }, [state]);

  const validateSingleField = (
    field: keyof QuotationFormValues,
    value: string
  ) => {
    const fieldSchema = publicQuotationSubmissionSchema.shape[field];
    if (!fieldSchema) return;
    const res = fieldSchema.safeParse(value);
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (res.success) {
        delete next[field];
      } else {
        next[field] = res.error.issues[0]?.message || 'Invalid value.';
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const payload = {
      fullName,
      email,
      company,
      phone,
      service,
      budget,
      timeline,
      referenceLink,
      timezone,
      details,
    };

    const parsed = publicQuotationSubmissionSchema.safeParse(payload);
    if (!parsed.success) {
      e.preventDefault();
      const nextErrors: FieldErrorsMap = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof QuotationFormValues | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      scrollToFirstError(nextErrors);
      toast.error(
        parsed.error.issues[0]?.message ||
          'Please review the highlighted fields and try again.'
      );
    }
  };

  const resetFormFields = () => {
    setFullName('');
    setEmail('');
    setCompany('');
    setPhone('');
    setService(initialService);
    setBudget('');
    setTimeline('');
    setReferenceLink('');
    setDetails('');
    setFieldErrors({});
  };

  if (isConfirmed) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="py-10 px-4 text-center flex flex-col items-center gap-5"
      >
        <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
        </div>

        <div className="space-y-2 max-w-md">
          <h3 className="text-2xl font-bold text-zinc-900">
            Thank you! We will reply within 24 hours.
          </h3>
          <p className="text-sm text-zinc-600 leading-relaxed">
            Our senior engineering team has received your requirements and is reviewing the scope.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 w-full sm:w-auto">
          <a
            href={getWhatsAppLink(undefined, whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chat with ${companyName} on WhatsApp (opens in a new tab)`}
            className="inline-flex items-center justify-center gap-2 min-h-12 px-7 rounded-full bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white text-sm font-semibold shadow-md shadow-[#01163B]/20 hover:shadow-lg transition-all w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
          >
            <WhatsappIcon className="w-4 h-4 shrink-0" />
            <span>Chat on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => {
              resetFormFields();
              setIsConfirmed(false);
              void issueFormTokenAction()
                .then((tok) => setFormStartToken(tok))
                .catch(() => undefined);
            }}
            className="min-h-12 px-5 rounded-full border border-zinc-200 bg-white hover:bg-zinc-50 text-xs sm:text-sm font-semibold text-zinc-700 transition-colors cursor-pointer w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
          >
            Submit another inquiry
          </button>
        </div>
      </div>
    );
  }

  const trimmedDetailsLen = details.trim().length;
  const detailsCharsNeeded = Math.max(0, 20 - trimmedDetailsLen);

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={handleSubmit}
      className="flex flex-col gap-6"
      noValidate
    >
      <div className="flex flex-col gap-1.5">
        <h3 className="text-xl sm:text-2xl font-bold text-zinc-900">
          Request your free estimate
        </h3>
        <p className="text-xs sm:text-sm text-zinc-500">
          Fill in the details below and our team will respond within 24 hours.
        </p>
      </div>

      {/* Signed Form Start Time Token & Detected Timezone */}
      <input
        type="hidden"
        name="formStartToken"
        value={formStartToken}
        readOnly
      />
      <input type="hidden" name="timezone" value={timezone} readOnly />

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

      <fieldset
        disabled={isPending}
        className="flex flex-col gap-6 min-w-0 border-0 p-0 m-0"
      >
        {/* Row 1: Full Name + Work Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-1.5 min-w-0">
            <label htmlFor="contact-fullName" className={LABEL_CLASS}>
              Full Name <span className="text-[#01163B]">*</span>
            </label>
            <input
              id="contact-fullName"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                const v = e.target.value;
                setFullName(v);
                if (fieldErrors.fullName) validateSingleField('fullName', v);
              }}
              onBlur={() => validateSingleField('fullName', fullName)}
              placeholder="Jane Cooper"
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={
                fieldErrors.fullName ? 'error-fullName' : undefined
              }
              className={cn(
                INPUT_CLASS,
                fieldErrors.fullName &&
                  'border-red-500 focus:border-red-600 focus-visible:ring-red-500/20'
              )}
            />
            {fieldErrors.fullName && (
              <p
                id="error-fullName"
                role="alert"
                className="text-xs text-red-600"
              >
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5 min-w-0">
            <label htmlFor="contact-email" className={LABEL_CLASS}>
              Work Email <span className="text-[#01163B]">*</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                const v = e.target.value;
                setEmail(v);
                if (fieldErrors.email) validateSingleField('email', v);
              }}
              onBlur={() => validateSingleField('email', email)}
              placeholder="jane@company.com"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'error-email' : undefined}
              className={cn(
                INPUT_CLASS,
                fieldErrors.email &&
                  'border-red-500 focus:border-red-600 focus-visible:ring-red-500/20'
              )}
            />
            {fieldErrors.email && (
              <p id="error-email" role="alert" className="text-xs text-red-600">
                {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        {/* Row 2: Company / Organization + Phone / WhatsApp */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-1.5 min-w-0">
            <label htmlFor="contact-company" className={LABEL_CLASS}>
              Company / Organization
            </label>
            <input
              id="contact-company"
              name="company"
              type="text"
              autoComplete="organization"
              value={company}
              onChange={(e) => {
                const v = e.target.value;
                setCompany(v);
                if (fieldErrors.company) validateSingleField('company', v);
              }}
              onBlur={() => validateSingleField('company', company)}
              placeholder="Acme Inc."
              aria-invalid={Boolean(fieldErrors.company)}
              aria-describedby={
                fieldErrors.company ? 'error-company' : undefined
              }
              className={cn(
                INPUT_CLASS,
                fieldErrors.company &&
                  'border-red-500 focus:border-red-600 focus-visible:ring-red-500/20'
              )}
            />
            {fieldErrors.company && (
              <p
                id="error-company"
                role="alert"
                className="text-xs text-red-600"
              >
                {fieldErrors.company}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5 min-w-0">
            <label htmlFor="contact-phone" className={LABEL_CLASS}>
              Phone / WhatsApp
            </label>
            <input
              id="contact-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => {
                const v = e.target.value;
                setPhone(v);
                if (fieldErrors.phone) validateSingleField('phone', v);
              }}
              onBlur={() => validateSingleField('phone', phone)}
              placeholder="+44 20 7946 0958"
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={
                fieldErrors.phone ? 'helper-phone error-phone' : 'helper-phone'
              }
              className={cn(
                INPUT_CLASS,
                fieldErrors.phone &&
                  'border-red-500 focus:border-red-600 focus-visible:ring-red-500/20'
              )}
            />
            <p id="helper-phone" className="text-xs text-zinc-500">
              Include country code
            </p>
            {fieldErrors.phone && (
              <p id="error-phone" role="alert" className="text-xs text-red-600">
                {fieldErrors.phone}
              </p>
            )}
          </div>
        </div>

        {/* Row 3: Service Required */}
        <SelectField
          id="contact-service"
          name="service"
          label="Service Required"
          placeholder="Select a service"
          options={resolvedServiceOptions}
          required
          value={service}
          disabled={isPending}
          onChange={(v) => {
            setService(v);
            if (fieldErrors.service) validateSingleField('service', v);
          }}
          onBlur={() => validateSingleField('service', service)}
          error={fieldErrors.service}
        />

        {/* Row 4: Investment Range + Expected Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SelectField
            id="contact-budget"
            name="budget"
            label="Investment Range"
            placeholder="Select a range"
            options={BUDGET_OPTIONS}
            value={budget}
            disabled={isPending}
            onChange={(v) => {
              setBudget(v);
              if (fieldErrors.budget) validateSingleField('budget', v);
            }}
            onBlur={() => validateSingleField('budget', budget)}
            helperText="Approximate, in USD"
            error={fieldErrors.budget}
          />

          <SelectField
            id="contact-timeline"
            name="timeline"
            label="Expected Timeline"
            placeholder="When do you need it?"
            options={TIMELINE_OPTIONS}
            value={timeline}
            disabled={isPending}
            onChange={(v) => {
              setTimeline(v);
              if (fieldErrors.timeline) validateSingleField('timeline', v);
            }}
            onBlur={() => validateSingleField('timeline', timeline)}
            error={fieldErrors.timeline}
          />
        </div>

        {/* Row 5: Reference Link */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1.5 min-w-0">
            <label htmlFor="contact-referenceLink" className={LABEL_CLASS}>
              Website or reference link (optional)
            </label>
            <input
              id="contact-referenceLink"
              name="referenceLink"
              type="url"
              inputMode="url"
              autoComplete="url"
              value={referenceLink}
              onChange={(e) => {
                const v = e.target.value;
                setReferenceLink(v);
                if (fieldErrors.referenceLink) {
                  validateSingleField('referenceLink', v);
                }
              }}
              onBlur={() => validateSingleField('referenceLink', referenceLink)}
              placeholder="https://example.com"
              aria-invalid={Boolean(fieldErrors.referenceLink)}
              aria-describedby={
                fieldErrors.referenceLink ? 'error-referenceLink' : undefined
              }
              className={cn(
                INPUT_CLASS,
                fieldErrors.referenceLink &&
                  'border-red-500 focus:border-red-600 focus-visible:ring-red-500/20'
              )}
            />
            {fieldErrors.referenceLink && (
              <p
                id="error-referenceLink"
                role="alert"
                className="text-xs text-red-600"
              >
                {fieldErrors.referenceLink}
              </p>
            )}
          </div>
        </div>

        {/* Row 6: Your Requirements textarea */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="contact-details" className={LABEL_CLASS}>
              Your Requirements <span className="text-[#01163B]">*</span>
            </label>
            <span
              className={cn(
                'text-xs font-medium tabular-nums',
                details.length > 2800 ? 'text-amber-600' : 'text-zinc-500'
              )}
            >
              {details.length} / 3000
            </span>
          </div>

          <textarea
            id="contact-details"
            name="details"
            required
            maxLength={3000}
            value={details}
            onChange={(e) => {
              const v = e.target.value;
              setDetails(v);
              if (fieldErrors.details) validateSingleField('details', v);
            }}
            onBlur={() => validateSingleField('details', details)}
            placeholder="Tell us what you want to build, the problem it solves, who will use it, and any features or references you have in mind."
            aria-invalid={Boolean(fieldErrors.details)}
            aria-describedby={
              [
                detailsCharsNeeded > 0 ? 'hint-details' : undefined,
                fieldErrors.details ? 'error-details' : undefined,
              ]
                .filter(Boolean)
                .join(' ') || undefined
            }
            className={cn(
              BASE_FIELD_CLASS,
              'py-3 min-h-[140px] resize-none',
              fieldErrors.details &&
                'border-red-500 focus:border-red-600 focus-visible:ring-red-500/20'
            )}
          />

          {detailsCharsNeeded > 0 && (
            <p id="hint-details" className="text-xs text-zinc-500">
              {trimmedDetailsLen === 0
                ? 'Please share at least 20 characters so we can scope your request.'
                : `${detailsCharsNeeded} more character${detailsCharsNeeded === 1 ? '' : 's'} needed (minimum 20).`}
            </p>
          )}

          {fieldErrors.details && (
            <p id="error-details" role="alert" className="text-xs text-red-600">
              {fieldErrors.details}
            </p>
          )}
        </div>

        {/* Submit Button + Consent Line */}
        <div className="space-y-2.5 pt-1">
          <Button
            type="submit"
            variant="gradient"
            size="lg"
            disabled={isPending}
            fullWidth
            className="min-h-12"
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

        </div>
      </fieldset>
    </form>
  );
}

export default ContactForm;
