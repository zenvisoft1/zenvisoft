'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createReview, updateReview } from '@/app/actions/reviews';
import { ImageUploader } from '@/components/dashboard';
import {
  FormCheckbox,
  FormField,
  FormInput,
  FormSection,
  FormSelect,
  FormTextarea,
  StickyFormActions,
} from '@/components/dashboard/form';
import { ReviewCard } from '@/components/reviews/ReviewCard';
import type {
  AdminReviewDTO,
  ProjectSelectOption,
  PublicReviewDTO,
} from '@/lib/data/reviews';
import { REVIEW_SOURCE_OPTIONS } from '@/lib/review-sources';
import { deriveTeamInitials } from '@/lib/team-themes';
import { cn } from '@/lib/utils';
import {
  createReviewSchema,
  REVIEW_MESSAGE_MAX_LENGTH,
} from '@/lib/validations/review';
import type { ImageAsset, ReviewSource } from '@/types';
import { StarRatingInput } from './StarRatingInput';

export interface ReviewFormProps {
  mode: 'create' | 'edit';
  initialData?: AdminReviewDTO;
  projectOptions: ProjectSelectOption[];
  defaultOrder?: number;
}

const SOURCE_SELECT_OPTIONS = REVIEW_SOURCE_OPTIONS.map((opt) => ({
  value: opt.value,
  label: opt.label,
}));

export function ReviewForm({
  mode,
  initialData,
  projectOptions,
  defaultOrder = 1,
}: ReviewFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [avatar, setAvatar] = useState<ImageAsset | null>(
    initialData?.avatar?.url ? initialData.avatar : null
  );
  const [clientName, setClientName] = useState(initialData?.clientName ?? '');
  const [clientRole, setClientRole] = useState(initialData?.clientRole ?? '');
  const [company, setCompany] = useState(initialData?.company ?? '');
  const [country, setCountry] = useState(initialData?.country ?? '');
  const [rating, setRating] = useState<number>(initialData?.rating ?? 5);
  const [message, setMessage] = useState(initialData?.message ?? '');
  const [projectId, setProjectId] = useState<string>(
    initialData?.projectId ?? ''
  );
  const [source, setSource] = useState<ReviewSource>(
    initialData?.source ?? 'direct'
  );
  const [sourceUrl, setSourceUrl] = useState(initialData?.sourceUrl ?? '');
  const [hasClientPermission, setHasClientPermission] = useState<boolean>(
    initialData?.hasClientPermission ?? false
  );
  const [order, setOrder] = useState<string>(
    String(initialData?.order ?? defaultOrder)
  );
  const [isVisible, setIsVisible] = useState<boolean>(
    initialData?.hasClientPermission ? Boolean(initialData?.isVisible) : false
  );
  const [isFeatured, setIsFeatured] = useState<boolean>(
    initialData?.isFeatured ?? false
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const caseStudySelectOptions = useMemo(
    () => [
      { value: '', label: 'None (general testimonial)' },
      ...projectOptions.map((proj) => ({
        value: proj.id,
        label: proj.title,
      })),
    ],
    [projectOptions]
  );

  const initialSnapshot = useMemo(
    () =>
      JSON.stringify({
        avatarUrl: initialData?.avatar?.url ?? '',
        clientName: initialData?.clientName ?? '',
        clientRole: initialData?.clientRole ?? '',
        company: initialData?.company ?? '',
        country: initialData?.country ?? '',
        rating: initialData?.rating ?? 5,
        message: initialData?.message ?? '',
        projectId: initialData?.projectId ?? '',
        source: initialData?.source ?? 'direct',
        sourceUrl: initialData?.sourceUrl ?? '',
        hasClientPermission: initialData?.hasClientPermission ?? false,
        order: String(initialData?.order ?? defaultOrder),
        isVisible: initialData?.hasClientPermission
          ? Boolean(initialData?.isVisible)
          : false,
        isFeatured: initialData?.isFeatured ?? false,
      }),
    [initialData, defaultOrder]
  );

  const currentSnapshot = JSON.stringify({
    avatarUrl: avatar?.url ?? '',
    clientName,
    clientRole,
    company,
    country,
    rating,
    message,
    projectId,
    source,
    sourceUrl,
    hasClientPermission,
    order,
    isVisible,
    isFeatured,
  });

  const isDirty = initialSnapshot !== currentSnapshot;

  useEffect(() => {
    if (!isDirty || isSubmitting) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, isSubmitting]);

  function handlePermissionChange(checked: boolean) {
    setHasClientPermission(checked);
    if (!checked) {
      setIsVisible(false);
    }
  }

  function scrollToFirstError(errorsMap: Record<string, string>) {
    requestAnimationFrame(() => {
      const formEl = formRef.current;
      if (!formEl) return;
      const firstInvalid = formEl.querySelector<HTMLElement>(
        '[aria-invalid="true"], [data-field-error="true"]'
      );
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if ('focus' in firstInvalid) {
          firstInvalid.focus({ preventScroll: true });
        }
      } else if (Object.keys(errorsMap).length > 0) {
        formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const payload = {
      clientName: clientName.trim(),
      clientRole: clientRole.trim(),
      company: company.trim(),
      country: country.trim(),
      avatar: avatar ?? { url: '', publicId: '' },
      rating,
      message: message.trim(),
      project: projectId.trim() || null,
      source,
      sourceUrl: sourceUrl.trim(),
      hasClientPermission,
      isFeatured,
      order: order.trim() === '' ? defaultOrder : Number(order),
      isVisible: hasClientPermission ? isVisible : false,
    };

    const parsed = createReviewSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.map(String).join('.') || 'form';
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      toast.error(
        parsed.error.issues[0]?.message ||
          'Please fix the highlighted fields.'
      );
      scrollToFirstError(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const result =
        mode === 'create'
          ? await createReview(parsed.data)
          : await updateReview(initialData!.id, parsed.data);

      if (!result.success) {
        const serverErrors: Record<string, string> = {};
        if (result.fieldErrors) {
          for (const [k, messages] of Object.entries(result.fieldErrors)) {
            if (messages?.[0]) {
              serverErrors[k] = messages[0];
            }
          }
        }
        setFieldErrors(serverErrors);
        toast.error(result.message);
        scrollToFirstError(serverErrors);
        return;
      }

      toast.success(result.message);
      router.push('/dashboard/reviews');
      router.refresh();
    } catch {
      toast.error('Something went wrong while saving. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCancel() {
    if (
      isDirty &&
      !window.confirm('You have unsaved changes. Leave without saving?')
    ) {
      return;
    }
    router.push('/dashboard/reviews');
  }

  const livePreviewReview: PublicReviewDTO = {
    id: initialData?.id ?? 'preview',
    clientName: clientName.trim() || 'Jane Cooper',
    clientRole: clientRole.trim() || 'VP of Engineering',
    company: company.trim() || 'Acme Cloud',
    country: country.trim() || 'United Kingdom',
    initials: clientName.trim()
      ? deriveTeamInitials(clientName)
      : 'JC',
    avatarUrl: avatar?.url ?? '',
    rating,
    message:
      message.trim() ||
      'Zenvisoft delivered our SaaS platform ahead of schedule with clean architecture, weekly demos, and zero surprises.',
    source,
    sourceUrl: sourceUrl.trim(),
    isFeatured,
    projectId: projectId || null,
  };

  return (
    <form ref={formRef} onSubmit={(e) => void handleSubmit(e)} noValidate>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Sections */}
        <div className="lg:col-span-7 space-y-6">
          {/* a) Client Photo & b) Client Details */}
          <FormSection
            title="Client Profile"
            description="Client photo (optional) and attribution details displayed under the quote."
          >
            <ImageUploader
              label="Client Photo"
              name="avatar"
              folder="reviews"
              aspect="square"
              value={avatar}
              onChange={setAvatar}
              helpText="Square headshot recommended (JPEG, PNG, WebP, or AVIF up to 5 MB). Leave empty to display an initials avatar."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <FormField
                id="review-clientName"
                label="Client Name"
                required
                error={fieldErrors.clientName}
              >
                <FormInput
                  id="review-clientName"
                  name="clientName"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Jane Cooper"
                  error={fieldErrors.clientName}
                />
              </FormField>

              <FormField
                id="review-clientRole"
                label="Role / Title"
                required
                error={fieldErrors.clientRole}
              >
                <FormInput
                  id="review-clientRole"
                  name="clientRole"
                  required
                  value={clientRole}
                  onChange={(e) => setClientRole(e.target.value)}
                  placeholder="e.g. CTO & Co-Founder"
                  error={fieldErrors.clientRole}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField
                id="review-company"
                label="Company"
                error={fieldErrors.company}
              >
                <FormInput
                  id="review-company"
                  name="company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. FinScale Inc."
                  error={fieldErrors.company}
                />
              </FormField>

              <FormField
                id="review-country"
                label="Country"
                error={fieldErrors.country}
              >
                <FormInput
                  id="review-country"
                  name="country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. United States"
                  error={fieldErrors.country}
                />
              </FormField>
            </div>
          </FormSection>

          {/* c) Rating, d) Review Text, e) Related Case Study, f) Source */}
          <FormSection
            title="Testimonial Content & Verification"
            description="Star rating, full quote, optional linked case study, and external verification link."
          >
            <FormField
              id="review-rating"
              label="Star Rating"
              required
              error={fieldErrors.rating}
            >
              <StarRatingInput
                id="review-rating"
                value={rating}
                onChange={setRating}
              />
            </FormField>

            <FormField
              id="review-message"
              label="Review Text"
              required
              hint={
                <span
                  className={cn(
                    'font-mono',
                    message.length > REVIEW_MESSAGE_MAX_LENGTH
                      ? 'text-rose-400 font-semibold'
                      : 'text-slate-400'
                  )}
                >
                  {message.length} / {REVIEW_MESSAGE_MAX_LENGTH}
                </span>
              }
              error={fieldErrors.message}
            >
              <FormTextarea
                id="review-message"
                name="message"
                required
                maxLength={REVIEW_MESSAGE_MAX_LENGTH}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share the client's exact words about working with Zenvisoft..."
                className="min-h-[140px]"
                error={fieldErrors.message}
              />
            </FormField>

            <FormField
              id="review-project"
              label="Related Case Study"
              hint="Optional"
              error={fieldErrors.project}
            >
              <FormSelect
                id="review-project"
                name="project"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                options={caseStudySelectOptions}
                error={fieldErrors.project}
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField
                id="review-source"
                label="Source Platform"
                error={fieldErrors.source}
              >
                <FormSelect
                  id="review-source"
                  name="source"
                  value={source}
                  onChange={(e) => setSource(e.target.value as ReviewSource)}
                  options={SOURCE_SELECT_OPTIONS}
                  error={fieldErrors.source}
                />
              </FormField>

              <FormField
                id="review-sourceUrl"
                label="Verification URL (HTTPS)"
                hint="Optional"
                error={fieldErrors.sourceUrl}
              >
                <FormInput
                  id="review-sourceUrl"
                  name="sourceUrl"
                  type="url"
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="https://www.upwork.com/..."
                  error={fieldErrors.sourceUrl}
                />
              </FormField>
            </div>
          </FormSection>

          {/* g) Permission & h) Display Order, Visible, Featured */}
          <FormSection
            title="Publishing Permission & Placement"
            description="Confirm explicit client approval before enabling public visibility."
          >
            <div data-field-error={Boolean(fieldErrors.isVisible)}>
              <FormCheckbox
                id="review-hasClientPermission"
                label="I have the client's permission to publish this review"
                description="Required before this testimonial can be shown publicly on Zenvisoft pages."
                checked={hasClientPermission}
                onChange={handlePermissionChange}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
              <FormField
                id="review-order"
                label="Display Order"
                error={fieldErrors.order}
              >
                <FormInput
                  id="review-order"
                  name="order"
                  type="number"
                  min={0}
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  error={fieldErrors.order}
                />
              </FormField>

              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <FormCheckbox
                  id="review-isVisible"
                  label="Visible on Website"
                  description={
                    hasClientPermission
                      ? 'Show on public testimonial pages.'
                      : 'Check client permission first to enable.'
                  }
                  checked={hasClientPermission && isVisible}
                  disabled={!hasClientPermission}
                  onChange={setIsVisible}
                />

                <FormCheckbox
                  id="review-isFeatured"
                  label="Featured on Home Page"
                  description="Include in the home page testimonials carousel."
                  checked={isFeatured}
                  onChange={setIsFeatured}
                />
              </div>
            </div>

            {fieldErrors.isVisible && (
              <p role="alert" className="text-xs font-medium text-rose-400">
                {fieldErrors.isVisible}
              </p>
            )}
          </FormSection>
        </div>

        {/* i) Live Side-by-Side Public Card Preview */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Live Public Card Preview
                </h2>
                <p className="text-xs text-slate-400">
                  Exact appearance on Zenvisoft public pages
                </p>
              </div>
              <span
                className={cn(
                  'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap',
                  hasClientPermission && isVisible
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-slate-500/15 text-slate-400 border-slate-600/30'
                )}
              >
                {hasClientPermission && isVisible ? 'Visible' : 'Hidden'}
              </span>
            </div>

            <div className="rounded-2xl bg-slate-100 p-5">
              <ReviewCard review={livePreviewReview} unoptimizedPreview />
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky Bottom Action Bar */}
      <StickyFormActions
        onCancel={handleCancel}
        submitLabel={mode === 'create' ? 'Add Review' : 'Save Changes'}
        isSubmitting={isSubmitting}
        isDirty={isDirty}
      />
    </form>
  );
}

