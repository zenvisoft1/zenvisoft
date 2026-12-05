'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { createProject, updateProject } from '@/app/actions/projects';
import { ImageListUploader, ImageUploader } from '@/components/dashboard';
import {
  FormCheckbox,
  FormField,
  FormInput,
  FormSection,
  FormSelect,
  FormTextarea,
  StickyFormActions,
} from '@/components/dashboard/form';
import type {
  AdminProjectDTO,
  ProjectMetricDTO,
} from '@/lib/data/projects';
import { slugify } from '@/lib/slugify';
import {
  PROJECT_SECTION_MAX,
  PROJECT_SHORT_DESC_MAX,
  projectInputSchema,
} from '@/lib/validations/project';
import type { ProjectStatus } from '@/models/Project';
import type { ImageAsset } from '@/types';

export interface ProjectFormProps {
  mode: 'create' | 'edit';
  initialData?: AdminProjectDTO;
  defaultOrder?: number;
}

const STATUS_OPTIONS: ReadonlyArray<{ value: ProjectStatus; label: string }> = [
  { value: 'draft', label: 'Draft (hidden from public site)' },
  { value: 'published', label: 'Published (live on /case-studies)' },
];

const CATEGORY_SUGGESTIONS = [
  'SaaS',
  'Mobile App',
  'Web App',
  'AI / ML',
  'E-commerce',
  'Fintech',
  'Healthcare',
  'Enterprise',
];

function ChipListEditor({
  id,
  label,
  placeholder,
  items,
  onChange,
  hint,
  error,
}: {
  id: string;
  label: string;
  placeholder: string;
  items: string[];
  onChange: (next: string[]) => void;
  hint?: string;
  error?: string;
}) {
  const [draft, setDraft] = useState('');

  function commitTokens(raw: string) {
    const incoming = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    const merged = [...items];
    for (const tok of incoming) {
      if (!merged.some((existing) => existing.toLowerCase() === tok.toLowerCase())) {
        merged.push(tok);
      }
    }
    onChange(merged);
    setDraft('');
  }

  function removeAt(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <FormField id={id} label={label} hint={hint} error={error}>
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <FormInput
            id={id}
            value={draft}
            error={error}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                commitTokens(draft);
              }
            }}
          />
          <button
            type="button"
            disabled={!draft.trim()}
            onClick={() => commitTokens(draft)}
            className="h-11 px-4 rounded-xl border border-console-border bg-console-surface hover:bg-white/[0.06] text-xs font-semibold text-white disabled:opacity-40 cursor-pointer shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            Add
          </button>
        </div>

        {items.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {items.map((item, index) => (
              <span
                key={`${item}-${index}`}
                className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-xs font-medium text-blue-200"
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() => removeAt(index)}
                  aria-label={`Remove ${item}`}
                  className="p-0.5 rounded-full hover:bg-blue-500/25 text-blue-300 hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </FormField>
  );
}

export function ProjectForm({
  mode,
  initialData,
  defaultOrder = 1,
}: ProjectFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);

  // Basic Info
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [slug, setSlug] = useState(initialData?.slug ?? '');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    mode === 'edit' && Boolean(initialData?.slug)
  );
  const [shortDescription, setShortDescription] = useState(
    initialData?.shortDescription ?? ''
  );
  const [category, setCategory] = useState(initialData?.category ?? 'SaaS');
  const [industry, setIndustry] = useState(initialData?.industry ?? '');
  const [clientName, setClientName] = useState(initialData?.clientName ?? '');
  const [clientCountry, setClientCountry] = useState(
    initialData?.clientCountry ?? ''
  );
  const [duration, setDuration] = useState(initialData?.duration ?? '');
  const [year, setYear] = useState<string>(
    String(initialData?.year ?? new Date().getFullYear())
  );
  const [myRole, setMyRole] = useState(initialData?.myRole ?? '');
  const [liveUrl, setLiveUrl] = useState(initialData?.liveUrl ?? '');

  // Case Study Content
  const [problem, setProblem] = useState(initialData?.problem ?? '');
  const [solution, setSolution] = useState(initialData?.solution ?? '');
  const [result, setResult] = useState(initialData?.result ?? '');

  // Metrics
  const [metrics, setMetrics] = useState<ProjectMetricDTO[]>(
    initialData?.metrics ?? []
  );

  // Tech & Tags
  const [techStack, setTechStack] = useState<string[]>(
    initialData?.techStack ?? []
  );
  const [tags, setTags] = useState<string[]>(initialData?.tags ?? []);

  // Images
  const [coverImage, setCoverImage] = useState<ImageAsset | null>(
    initialData?.coverImage?.url ? initialData.coverImage : null
  );
  const [gallery, setGallery] = useState<ImageAsset[]>(
    initialData?.gallery ?? []
  );

  // Client Testimonial
  const [testimonialQuote, setTestimonialQuote] = useState(
    initialData?.testimonial?.quote ?? ''
  );
  const [testimonialAuthorName, setTestimonialAuthorName] = useState(
    initialData?.testimonial?.authorName ?? ''
  );
  const [testimonialAuthorRole, setTestimonialAuthorRole] = useState(
    initialData?.testimonial?.authorRole ?? ''
  );

  // Publish & SEO
  const [status, setStatus] = useState<ProjectStatus>(
    initialData?.status ?? 'draft'
  );
  const [featured, setFeatured] = useState<boolean>(
    initialData?.featured ?? false
  );
  const [order, setOrder] = useState<string>(
    String(initialData?.order ?? defaultOrder)
  );
  const [seoTitle, setSeoTitle] = useState(initialData?.seo?.title ?? '');
  const [seoDescription, setSeoDescription] = useState(
    initialData?.seo?.description ?? ''
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Build snapshot payload helper
  function buildPayload() {
    return {
      title,
      slug: slug.trim() || slugify(title),
      shortDescription,
      problem,
      solution,
      result,
      metrics: metrics
        .map((m) => ({ label: m.label.trim(), value: m.value.trim() }))
        .filter((m) => m.label || m.value),
      category,
      industry,
      clientName,
      clientCountry,
      duration,
      year,
      myRole,
      techStack,
      tags,
      coverImage: coverImage ?? { url: '', publicId: '' },
      gallery,
      liveUrl,
      testimonial: {
        quote: testimonialQuote,
        authorName: testimonialAuthorName,
        authorRole: testimonialAuthorRole,
      },
      featured,
      status,
      order,
      seo: {
        title: seoTitle,
        description: seoDescription,
      },
    };
  }

  const initialSnapshot = useMemo(
    () =>
      JSON.stringify({
        title: initialData?.title ?? '',
        slug: initialData?.slug ?? '',
        shortDescription: initialData?.shortDescription ?? '',
        category: initialData?.category ?? 'SaaS',
        industry: initialData?.industry ?? '',
        clientName: initialData?.clientName ?? '',
        clientCountry: initialData?.clientCountry ?? '',
        duration: initialData?.duration ?? '',
        year: String(initialData?.year ?? new Date().getFullYear()),
        myRole: initialData?.myRole ?? '',
        liveUrl: initialData?.liveUrl ?? '',
        problem: initialData?.problem ?? '',
        solution: initialData?.solution ?? '',
        result: initialData?.result ?? '',
        metrics: initialData?.metrics ?? [],
        techStack: initialData?.techStack ?? [],
        tags: initialData?.tags ?? [],
        coverUrl: initialData?.coverImage?.url ?? '',
        gallery: initialData?.gallery ?? [],
        testimonialQuote: initialData?.testimonial?.quote ?? '',
        testimonialAuthorName: initialData?.testimonial?.authorName ?? '',
        testimonialAuthorRole: initialData?.testimonial?.authorRole ?? '',
        status: initialData?.status ?? 'draft',
        featured: initialData?.featured ?? false,
        order: String(initialData?.order ?? defaultOrder),
        seoTitle: initialData?.seo?.title ?? '',
        seoDescription: initialData?.seo?.description ?? '',
      }),
    [initialData, defaultOrder]
  );

  const currentSnapshot = JSON.stringify({
    title,
    slug,
    shortDescription,
    category,
    industry,
    clientName,
    clientCountry,
    duration,
    year,
    myRole,
    liveUrl,
    problem,
    solution,
    result,
    metrics,
    techStack,
    tags,
    coverUrl: coverImage?.url ?? '',
    gallery,
    testimonialQuote,
    testimonialAuthorName,
    testimonialAuthorRole,
    status,
    featured,
    order,
    seoTitle,
    seoDescription,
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

  function clearError(key: string) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function handleTitleChange(val: string) {
    clearError('title');
    setTitle(val);
    if (!slugManuallyEdited) {
      clearError('slug');
      setSlug(slugify(val));
    }
  }

  function scrollToFirstError() {
    requestAnimationFrame(() => {
      const formEl = formRef.current;
      if (!formEl) return;
      const firstInvalid = formEl.querySelector<HTMLElement>(
        '[data-field-error="true"]'
      );
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const focusable = firstInvalid.querySelector<HTMLElement>(
          'input, textarea, select, button'
        );
        focusable?.focus({ preventScroll: true });
      }
    });
  }

  function addMetricRow() {
    setMetrics((prev) => [...prev, { label: '', value: '' }]);
  }

  function updateMetricRow(
    index: number,
    field: 'label' | 'value',
    val: string
  ) {
    clearError('metrics');
    clearError(`metrics.${index}.${field}`);
    setMetrics((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: val } : row))
    );
  }

  function removeMetricRow(index: number) {
    setMetrics((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const payload = buildPayload();
    const parsed = projectInputSchema.safeParse(payload);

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
          'Please fix the highlighted fields before saving.'
      );
      scrollToFirstError();
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const res =
        mode === 'create'
          ? await createProject(payload)
          : await updateProject(initialData!.id, payload);

      if (!res.success) {
        if (res.fieldErrors) {
          const mapped: Record<string, string> = {};
          for (const [key, messages] of Object.entries(res.fieldErrors)) {
            if (messages[0]) mapped[key] = messages[0];
          }
          setFieldErrors(mapped);
          scrollToFirstError();
        }
        toast.error(res.error || res.message || 'Unable to save case study.');
        return;
      }

      toast.success(res.message || 'Case study saved.');
      router.push('/dashboard/projects');
      router.refresh();
    } catch {
      toast.error('Unexpected error saving case study.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const missingPublishItems = [
    !title.trim() ? 'Title' : null,
    !(slug.trim() || slugify(title)) ? 'Slug' : null,
    shortDescription.trim().length < 10 ? 'Short description' : null,
    !problem.trim() ? 'Problem' : null,
    !solution.trim() ? 'Solution' : null,
    !result.trim() ? 'Result' : null,
    !coverImage?.url?.trim() ? 'Cover image' : null,
  ].filter(Boolean) as string[];

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 max-w-5xl"
    >
      {/* 1. Basic Info */}
      <FormSection
        title="Basic Info"
        description="Core case study details, client context, and URL slug."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField
            id="project-title"
            label="Project title"
            required
            error={fieldErrors.title}
          >
            <FormInput
              id="project-title"
              value={title}
              error={fieldErrors.title}
              maxLength={180}
              placeholder="Multi-tenant Analytics SaaS Platform"
              onChange={(e) => handleTitleChange(e.target.value)}
            />
          </FormField>

          <FormField
            id="project-slug"
            label="URL slug"
            required
            hint="Used in /case-studies/<slug>"
            error={fieldErrors.slug}
          >
            <div className="flex items-center gap-2">
              <FormInput
                id="project-slug"
                value={slug}
                error={fieldErrors.slug}
                maxLength={200}
                placeholder="analytics-saas-platform"
                onChange={(e) => {
                  clearError('slug');
                  setSlugManuallyEdited(true);
                  setSlug(e.target.value);
                }}
              />
              <button
                type="button"
                title="Regenerate slug from title"
                onClick={() => {
                  clearError('slug');
                  setSlugManuallyEdited(false);
                  setSlug(slugify(title));
                }}
                className="h-11 w-11 rounded-xl border border-console-border bg-console-surface hover:bg-white/[0.06] text-slate-300 hover:text-white inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </FormField>
        </div>

        <FormField
          id="project-shortDescription"
          label="Short description"
          required={status === 'published'}
          hint={`${shortDescription.length} / ${PROJECT_SHORT_DESC_MAX}`}
          error={fieldErrors.shortDescription}
        >
          <FormTextarea
            id="project-shortDescription"
            rows={3}
            maxLength={PROJECT_SHORT_DESC_MAX}
            value={shortDescription}
            error={fieldErrors.shortDescription}
            placeholder="Concise 1-2 sentence overview shown on homepage cards and hero header."
            onChange={(e) => {
              clearError('shortDescription');
              setShortDescription(e.target.value);
            }}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <FormField
            id="project-category"
            label="Category"
            required
            error={fieldErrors.category}
          >
            <FormInput
              id="project-category"
              list="project-category-options"
              value={category}
              error={fieldErrors.category}
              placeholder="SaaS"
              onChange={(e) => {
                clearError('category');
                setCategory(e.target.value);
              }}
            />
            <datalist id="project-category-options">
              {CATEGORY_SUGGESTIONS.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </FormField>

          <FormField
            id="project-industry"
            label="Industry"
            error={fieldErrors.industry}
          >
            <FormInput
              id="project-industry"
              value={industry}
              error={fieldErrors.industry}
              placeholder="Fintech / B2B Operations"
              onChange={(e) => {
                clearError('industry');
                setIndustry(e.target.value);
              }}
            />
          </FormField>

          <FormField
            id="project-myRole"
            label="Our role"
            error={fieldErrors.myRole}
          >
            <FormInput
              id="project-myRole"
              value={myRole}
              error={fieldErrors.myRole}
              placeholder="End-to-End Architecture & Delivery"
              onChange={(e) => {
                clearError('myRole');
                setMyRole(e.target.value);
              }}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <FormField
            id="project-clientName"
            label="Client name"
            error={fieldErrors.clientName}
          >
            <FormInput
              id="project-clientName"
              value={clientName}
              error={fieldErrors.clientName}
              placeholder="FinScale Inc."
              onChange={(e) => {
                clearError('clientName');
                setClientName(e.target.value);
              }}
            />
          </FormField>

          <FormField
            id="project-clientCountry"
            label="Client country"
            error={fieldErrors.clientCountry}
          >
            <FormInput
              id="project-clientCountry"
              value={clientCountry}
              error={fieldErrors.clientCountry}
              placeholder="United Kingdom"
              onChange={(e) => {
                clearError('clientCountry');
                setClientCountry(e.target.value);
              }}
            />
          </FormField>

          <FormField
            id="project-duration"
            label="Duration"
            error={fieldErrors.duration}
          >
            <FormInput
              id="project-duration"
              value={duration}
              error={fieldErrors.duration}
              placeholder="8 weeks"
              onChange={(e) => {
                clearError('duration');
                setDuration(e.target.value);
              }}
            />
          </FormField>

          <FormField
            id="project-year"
            label="Year"
            error={fieldErrors.year}
          >
            <FormInput
              id="project-year"
              type="number"
              min={2000}
              max={2100}
              value={year}
              error={fieldErrors.year}
              onChange={(e) => {
                clearError('year');
                setYear(e.target.value);
              }}
            />
          </FormField>
        </div>

        <FormField
          id="project-liveUrl"
          label="Live product URL (optional)"
          hint="Must start with https://"
          error={fieldErrors.liveUrl}
        >
          <FormInput
            id="project-liveUrl"
            type="url"
            value={liveUrl}
            error={fieldErrors.liveUrl}
            placeholder="https://app.example.com"
            onChange={(e) => {
              clearError('liveUrl');
              setLiveUrl(e.target.value);
            }}
          />
        </FormField>
      </FormSection>

      {/* 2. Case Study Content */}
      <FormSection
        title="Case Study Narrative"
        description="Required when publishing. Explain the business problem, engineering solution, and measurable outcome."
      >
        <FormField
          id="project-problem"
          label="The Problem"
          required={status === 'published'}
          hint={`${problem.length} / ${PROJECT_SECTION_MAX}`}
          error={fieldErrors.problem}
        >
          <FormTextarea
            id="project-problem"
            rows={4}
            maxLength={PROJECT_SECTION_MAX}
            value={problem}
            error={fieldErrors.problem}
            placeholder="What bottleneck, risk, or manual workflow did the client face before working with us?"
            onChange={(e) => {
              clearError('problem');
              setProblem(e.target.value);
            }}
          />
        </FormField>

        <FormField
          id="project-solution"
          label="Our Solution"
          required={status === 'published'}
          hint={`${solution.length} / ${PROJECT_SECTION_MAX}`}
          error={fieldErrors.solution}
        >
          <FormTextarea
            id="project-solution"
            rows={4}
            maxLength={PROJECT_SECTION_MAX}
            value={solution}
            error={fieldErrors.solution}
            placeholder="How did we design, architect, and ship the system to solve the problem cleanly?"
            onChange={(e) => {
              clearError('solution');
              setSolution(e.target.value);
            }}
          />
        </FormField>

        <FormField
          id="project-result"
          label="The Result"
          required={status === 'published'}
          hint={`${result.length} / ${PROJECT_SECTION_MAX}`}
          error={fieldErrors.result}
        >
          <FormTextarea
            id="project-result"
            rows={4}
            maxLength={PROJECT_SECTION_MAX}
            value={result}
            error={fieldErrors.result}
            placeholder="What concrete operational or business outcomes did the launched product deliver?"
            onChange={(e) => {
              clearError('result');
              setResult(e.target.value);
            }}
          />
        </FormField>
      </FormSection>

      {/* 3. Metrics */}
      <FormSection
        title="Key Metrics"
        description="Measurable impact highlights (e.g. Value: -60%, Label: Onboarding time)."
      >
        <div className="space-y-3">
          {metrics.map((row, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-[180px_1fr_auto] gap-3 items-start rounded-xl border border-slate-800 bg-[#071430]/60 p-3"
            >
              <div>
                <FormInput
                  id={`metric-value-${idx}`}
                  value={row.value}
                  error={fieldErrors[`metrics.${idx}.value`]}
                  placeholder="-60%"
                  aria-label={`Metric ${idx + 1} value`}
                  onChange={(e) => updateMetricRow(idx, 'value', e.target.value)}
                />
                {fieldErrors[`metrics.${idx}.value`] && (
                  <p className="text-xs text-rose-400 mt-1">
                    {fieldErrors[`metrics.${idx}.value`]}
                  </p>
                )}
              </div>

              <div>
                <FormInput
                  id={`metric-label-${idx}`}
                  value={row.label}
                  error={fieldErrors[`metrics.${idx}.label`]}
                  placeholder="Onboarding time"
                  aria-label={`Metric ${idx + 1} label`}
                  onChange={(e) => updateMetricRow(idx, 'label', e.target.value)}
                />
                {fieldErrors[`metrics.${idx}.label`] && (
                  <p className="text-xs text-rose-400 mt-1">
                    {fieldErrors[`metrics.${idx}.label`]}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeMetricRow(idx)}
                aria-label={`Remove metric ${idx + 1}`}
                className="h-11 w-11 rounded-xl border border-rose-500/20 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addMetricRow}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-dashed border-slate-700 hover:border-blue-500/60 bg-white/[0.02] hover:bg-blue-500/10 text-xs font-semibold text-blue-300 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Metric Row</span>
          </button>
        </div>
      </FormSection>

      {/* 4. Tech Stack & Tags */}
      <FormSection
        title="Tech Stack & Tags"
        description="Press Enter or comma to add technologies and category tags."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ChipListEditor
            id="project-techStack"
            label="Tech stack"
            placeholder="Next.js, TypeScript, PostgreSQL"
            items={techStack}
            onChange={(next) => {
              clearError('techStack');
              setTechStack(next);
            }}
            hint="Shown on detail page"
            error={fieldErrors.techStack}
          />

          <ChipListEditor
            id="project-tags"
            label="Tags"
            placeholder="Fintech, Multi-Tenant, API"
            items={tags}
            onChange={(next) => {
              clearError('tags');
              setTags(next);
            }}
            hint="Shown on summary cards"
            error={fieldErrors.tags}
          />
        </div>
      </FormSection>

      {/* 5. Images */}
      <FormSection
        title="Media & Gallery"
        description="Cover image (required before publishing) and optional gallery screenshots with lightbox."
      >
        <div data-field-error={Boolean(fieldErrors.coverImage)}>
          <ImageUploader
            label="Cover image"
            folder="projects"
            aspect="video"
            required={status === 'published'}
            value={coverImage}
            disabled={isSubmitting}
            helpText="Recommended 16:9 or 4:3 image (at least 1200px wide)."
            onChange={(asset) => {
              clearError('coverImage');
              setCoverImage(asset);
            }}
          />
          {fieldErrors.coverImage && (
            <p role="alert" className="text-xs font-medium text-rose-400 mt-1.5">
              {fieldErrors.coverImage}
            </p>
          )}
        </div>

        <ImageListUploader
          label="Project gallery screenshots (optional)"
          folder="projects"
          aspect="video"
          maxItems={10}
          value={gallery}
          disabled={isSubmitting}
          helpText="Displayed in the interactive lightbox gallery on /case-studies/[slug]."
          onChange={setGallery}
        />
      </FormSection>

      {/* 6. Client Testimonial */}
      <FormSection
        title="Client Testimonial (Optional)"
        description="Shown as a highlighted quote block inside the case study page when filled."
      >
        <FormField
          id="project-testimonial-quote"
          label="Client quote"
          error={fieldErrors['testimonial.quote']}
        >
          <FormTextarea
            id="project-testimonial-quote"
            rows={3}
            maxLength={800}
            value={testimonialQuote}
            error={fieldErrors['testimonial.quote']}
            placeholder="Zenvisoft delivered our core platform on schedule with zero production downtime..."
            onChange={(e) => {
              clearError('testimonial.quote');
              setTestimonialQuote(e.target.value);
            }}
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField
            id="project-testimonial-authorName"
            label="Author name"
            error={fieldErrors['testimonial.authorName']}
          >
            <FormInput
              id="project-testimonial-authorName"
              value={testimonialAuthorName}
              error={fieldErrors['testimonial.authorName']}
              placeholder="Elena Rostova"
              onChange={(e) => {
                clearError('testimonial.authorName');
                setTestimonialAuthorName(e.target.value);
              }}
            />
          </FormField>

          <FormField
            id="project-testimonial-authorRole"
            label="Author role & company"
            error={fieldErrors['testimonial.authorRole']}
          >
            <FormInput
              id="project-testimonial-authorRole"
              value={testimonialAuthorRole}
              error={fieldErrors['testimonial.authorRole']}
              placeholder="VP of Product, FinScale"
              onChange={(e) => {
                clearError('testimonial.authorRole');
                setTestimonialAuthorRole(e.target.value);
              }}
            />
          </FormField>
        </div>
      </FormSection>

      {/* 7. Publish Settings & SEO */}
      <FormSection
        title="Publish Settings & SEO"
        description="Control public visibility, homepage featured placement, and custom metadata."
      >
        {missingPublishItems.length > 0 && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 flex items-start gap-3">
            <AlertTriangle
              className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs text-amber-200 leading-relaxed">
              Before switching status to <strong>Published</strong>, please complete:{' '}
              {missingPublishItems.join(', ')}.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField
            id="project-status"
            label="Status"
            error={fieldErrors.status}
          >
            <FormSelect
              id="project-status"
              value={status}
              error={fieldErrors.status}
              options={STATUS_OPTIONS}
              onChange={(e) => {
                clearError('status');
                setStatus(e.target.value as ProjectStatus);
              }}
            />
          </FormField>

          <FormField
            id="project-order"
            label="Display order"
            hint="Lower numbers appear first"
            error={fieldErrors.order}
          >
            <FormInput
              id="project-order"
              type="number"
              step={1}
              value={order}
              error={fieldErrors.order}
              onChange={(e) => {
                clearError('order');
                setOrder(e.target.value);
              }}
            />
          </FormField>
        </div>

        <FormCheckbox
          id="project-featured"
          label="Feature on homepage"
          description="Featured case studies appear first on the homepage Case Studies section."
          checked={featured}
          disabled={isSubmitting}
          onChange={setFeatured}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
          <FormField
            id="project-seoTitle"
            label="Custom SEO title (optional)"
            error={fieldErrors['seo.title']}
          >
            <FormInput
              id="project-seoTitle"
              value={seoTitle}
              maxLength={160}
              error={fieldErrors['seo.title']}
              placeholder="Leave blank to use Project Title"
              onChange={(e) => {
                clearError('seo.title');
                setSeoTitle(e.target.value);
              }}
            />
          </FormField>

          <FormField
            id="project-seoDescription"
            label="Custom SEO description (optional)"
            error={fieldErrors['seo.description']}
          >
            <FormInput
              id="project-seoDescription"
              value={seoDescription}
              maxLength={320}
              error={fieldErrors['seo.description']}
              placeholder="Leave blank to use Short Description"
              onChange={(e) => {
                clearError('seo.description');
                setSeoDescription(e.target.value);
              }}
            />
          </FormField>
        </div>
      </FormSection>

      <StickyFormActions
        onCancel={() => router.push('/dashboard/projects')}
        cancelLabel="Cancel"
        submitLabel={mode === 'create' ? 'Create Project' : 'Save Changes'}
        isSubmitting={isSubmitting}
        isDirty={isDirty}
      />
    </form>
  );
}

