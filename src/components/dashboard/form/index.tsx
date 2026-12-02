'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export const CONSOLE_INPUT_BASE =
  'w-full rounded-xl border border-slate-800 bg-[#071430] px-4 text-sm text-white placeholder:text-slate-500 transition-colors focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed';

export interface FormSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormSection({
  title,
  description,
  children,
  className,
}: FormSectionProps) {
  return (
    <section
      className={cn(
        'rounded-2xl border border-console-border bg-console-card/85 p-5 sm:p-6 space-y-5',
        className
      )}
    >
      <div className="border-b border-console-border pb-3.5">
        <h2 className="text-sm sm:text-base font-bold text-white">{title}</h2>
        {description && (
          <p className="text-xs text-slate-400 mt-1">{description}</p>
        )}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  id,
  label,
  required,
  hint,
  error,
  children,
  className,
}: FormFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className={cn('flex flex-col gap-2', className)} data-field-error={Boolean(error)}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs sm:text-sm font-semibold text-slate-200">
          {label}
          {required && (
            <span className="text-rose-400 ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {hint && <span className="text-[11px] text-slate-400">{hint}</span>}
      </div>
      {children}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

export interface FormInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  function FormInput({ id, error, className, ...props }, ref) {
    return (
      <input
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error && id ? `${id}-error` : undefined}
        className={cn(
          CONSOLE_INPUT_BASE,
          'h-11',
          error && 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25',
          className
        )}
        {...props}
      />
    );
  }
);

export interface FormSelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
  options: ReadonlyArray<{ value: string; label: string }>;
}

export const FormSelect = React.forwardRef<HTMLSelectElement, FormSelectProps>(
  function FormSelect({ id, error, options, className, ...props }, ref) {
    return (
      <select
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error && id ? `${id}-error` : undefined}
        className={cn(
          CONSOLE_INPUT_BASE,
          'h-11 cursor-pointer',
          error && 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25',
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-[#071430] text-white">
            {opt.label}
          </option>
        ))}
      </select>
    );
  }
);

export interface FormTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const FormTextarea = React.forwardRef<
  HTMLTextAreaElement,
  FormTextareaProps
>(function FormTextarea({ id, error, className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      id={id}
      aria-invalid={Boolean(error)}
      aria-describedby={error && id ? `${id}-error` : undefined}
      className={cn(
        CONSOLE_INPUT_BASE,
        'py-3 min-h-[110px] resize-y',
        error && 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/25',
        className
      )}
      {...props}
    />
  );
});

export interface FormCheckboxProps {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export function FormCheckbox({
  id,
  label,
  description,
  checked,
  onChange,
  disabled,
}: FormCheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex items-start gap-3 rounded-xl border border-slate-800 bg-[#071430]/70 p-3.5 cursor-pointer hover:border-slate-700 transition-colors',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-900 text-blue-600 focus:ring-2 focus:ring-blue-500"
      />
      <span className="flex flex-col gap-0.5">
        <span className="text-xs sm:text-sm font-semibold text-white">{label}</span>
        {description && (
          <span className="text-xs text-slate-400 leading-snug">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

export interface StickyFormActionsProps {
  onCancel: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  isSubmitting?: boolean;
  isDirty?: boolean;
}

export function StickyFormActions({
  onCancel,
  submitLabel = 'Save Changes',
  cancelLabel = 'Cancel',
  isSubmitting = false,
  isDirty = false,
}: StickyFormActionsProps) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 sm:-mx-8 px-4 sm:px-8 py-4 mt-8 border-t border-console-border bg-console-bg/90 backdrop-blur-md flex items-center justify-between gap-4">
      <span className="text-xs text-slate-400 hidden sm:inline">
        {isDirty ? 'You have unsaved changes.' : 'All changes saved.'}
      </span>

      <div className="flex items-center justify-end gap-3 ml-auto">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onCancel}
          className="h-10 px-4 rounded-xl border border-console-border bg-console-card hover:bg-console-card-hover text-xs sm:text-sm font-semibold text-slate-300 hover:text-white disabled:opacity-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          {cancelLabel}
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-10 px-5 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] hover:from-blue-600 hover:to-blue-500 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-blue-600/25 disabled:opacity-50 inline-flex items-center gap-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          {isSubmitting && (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          )}
          <span>{isSubmitting ? 'Saving...' : submitLabel}</span>
        </button>
      </div>
    </div>
  );
}

