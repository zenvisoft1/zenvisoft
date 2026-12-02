'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe,
  Megaphone,
  Phone,
  Search,
  Share2,
  ShieldCheck,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { saveSiteSettings } from '@/app/actions/settings';
import { ImageUploader } from '@/components/dashboard/ImageUploader';
import {
  FormCheckbox,
  FormField,
  FormInput,
  FormSection,
  FormTextarea,
  StickyFormActions,
} from '@/components/dashboard/form';
import type {
  AdminSiteSettingsDTO,
  EnvironmentStatusDTO,
} from '@/lib/data/settings';
import { cn } from '@/lib/utils';
import {
  ANNOUNCEMENT_TEXT_MAX,
  META_DESCRIPTION_MAX,
  META_TITLE_MAX,
  SHORT_DESCRIPTION_MAX,
  siteSettingsSchema,
} from '@/lib/validations/settings';
import { getWhatsAppLink } from '@/lib/whatsapp';
import type { ImageAsset } from '@/types';

interface SettingsFormProps {
  initialData: AdminSiteSettingsDTO;
  envStatus: EnvironmentStatusDTO;
  siteUrl: string;
}

interface SettingsFormState {
  companyName: string;
  tagline: string;
  shortDescription: string;
  logo: ImageAsset | null;
  favicon: ImageAsset | null;
  email: string;
  whatsappNumber: string;
  phoneDisplay: string;
  address: string;
  city: string;
  country: string;
  businessHours: string;
  timezoneNote: string;
  socials: {
    linkedin: string;
    github: string;
    facebook: string;
    instagram: string;
    x: string;
    youtube: string;
    upwork: string;
    fiverr: string;
  };
  stats: {
    clientsSatisfied: string;
    projectsDelivered: string;
    yearsOfExperience: string;
    countriesServed: string;
    showStats: boolean;
  };
  defaultMetaTitle: string;
  defaultMetaDescription: string;
  ogImage: ImageAsset | null;
  footerText: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink: string;
}

const SECTION_TABS = [
  { id: 'section-company', label: 'Company', icon: Building2 },
  { id: 'section-contact', label: 'Contact', icon: Phone },
  { id: 'section-socials', label: 'Social links', icon: Share2 },
  { id: 'section-stats', label: 'Stats', icon: TrendingUp },
  { id: 'section-seo', label: 'SEO', icon: Search },
  {
    id: 'section-footer-announcement',
    label: 'Footer & Announcement',
    icon: Megaphone,
  },
] as const;

const SOCIAL_FIELDS: ReadonlyArray<{
  key: keyof SettingsFormState['socials'];
  label: string;
  placeholder: string;
}> = [
  {
    key: 'linkedin',
    label: 'LinkedIn',
    placeholder: 'https://www.linkedin.com/company/zenvi-soft/',
  },
  {
    key: 'github',
    label: 'GitHub',
    placeholder: 'https://github.com/zenvisoft',
  },
  {
    key: 'facebook',
    label: 'Facebook',
    placeholder: 'https://www.facebook.com/zenvisoft',
  },
  {
    key: 'instagram',
    label: 'Instagram',
    placeholder: 'https://www.instagram.com/zenvisoft.io',
  },
  {
    key: 'x',
    label: 'X (Twitter)',
    placeholder: 'https://x.com/zenvisoft',
  },
  {
    key: 'youtube',
    label: 'YouTube',
    placeholder: 'https://www.youtube.com/@zenvisoft',
  },
  {
    key: 'upwork',
    label: 'Upwork',
    placeholder: 'https://www.upwork.com/agencies/...',
  },
  {
    key: 'fiverr',
    label: 'Fiverr',
    placeholder: 'https://www.fiverr.com/...',
  },
];

function toAssetOrNull(asset?: ImageAsset | null): ImageAsset | null {
  if (!asset?.url?.trim()) return null;
  return {
    url: asset.url.trim(),
    publicId: asset.publicId?.trim() ?? '',
  };
}

function toInitialFormState(data: AdminSiteSettingsDTO): SettingsFormState {
  return {
    companyName: data.companyName,
    tagline: data.tagline,
    shortDescription: data.shortDescription,
    logo: toAssetOrNull(data.logo),
    favicon: toAssetOrNull(data.favicon),
    email: data.email,
    whatsappNumber: data.whatsappNumber,
    phoneDisplay: data.phoneDisplay,
    address: data.address,
    city: data.city,
    country: data.country,
    businessHours: data.businessHours,
    timezoneNote: data.timezoneNote,
    socials: { ...data.socials },
    stats: {
      clientsSatisfied:
        data.stats.clientsSatisfied !== null
          ? String(data.stats.clientsSatisfied)
          : '',
      projectsDelivered:
        data.stats.projectsDelivered !== null
          ? String(data.stats.projectsDelivered)
          : '',
      yearsOfExperience:
        data.stats.yearsOfExperience !== null
          ? String(data.stats.yearsOfExperience)
          : '',
      countriesServed:
        data.stats.countriesServed !== null
          ? String(data.stats.countriesServed)
          : '',
      showStats: data.stats.showStats,
    },
    defaultMetaTitle: data.defaultMetaTitle,
    defaultMetaDescription: data.defaultMetaDescription,
    ogImage: toAssetOrNull(data.ogImage),
    footerText: data.footerText,
    announcementEnabled: data.announcementEnabled,
    announcementText: data.announcementText,
    announcementLink: data.announcementLink,
  };
}

function toSubmissionPayload(form: SettingsFormState) {
  return {
    companyName: form.companyName,
    tagline: form.tagline,
    shortDescription: form.shortDescription,
    logo: form.logo ?? { url: '', publicId: '' },
    favicon: form.favicon ?? { url: '', publicId: '' },
    email: form.email,
    whatsappNumber: form.whatsappNumber,
    phoneDisplay: form.phoneDisplay,
    address: form.address,
    city: form.city,
    country: form.country,
    businessHours: form.businessHours,
    timezoneNote: form.timezoneNote,
    socials: form.socials,
    stats: {
      clientsSatisfied: form.stats.clientsSatisfied,
      projectsDelivered: form.stats.projectsDelivered,
      yearsOfExperience: form.stats.yearsOfExperience,
      countriesServed: form.stats.countriesServed,
      showStats: form.stats.showStats,
    },
    defaultMetaTitle: form.defaultMetaTitle,
    defaultMetaDescription: form.defaultMetaDescription,
    ogImage: form.ogImage ?? { url: '', publicId: '' },
    footerText: form.footerText,
    announcementEnabled: form.announcementEnabled,
    announcementText: form.announcementText,
    announcementLink: form.announcementLink,
  };
}

function scrollToFirstError() {
  requestAnimationFrame(() => {
    const first = document.querySelector<HTMLElement>(
      '[data-field-error="true"]'
    );
    if (first) {
      first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const focusable = first.querySelector<HTMLElement>(
        'input, textarea, select, button'
      );
      focusable?.focus({ preventScroll: true });
    }
  });
}

export function SettingsForm({
  initialData,
  envStatus,
  siteUrl,
}: SettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<string>(SECTION_TABS[0].id);

  const baseline = useMemo(
    () => toInitialFormState(initialData),
    [initialData]
  );
  const [savedSnapshot, setSavedSnapshot] =
    useState<SettingsFormState>(baseline);
  const [form, setForm] = useState<SettingsFormState>(baseline);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setSavedSnapshot(baseline);
    setForm(baseline);
  }, [baseline]);

  const isDirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(savedSnapshot),
    [form, savedSnapshot]
  );

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  function clearFieldError(path: string) {
    setErrors((prev) => {
      if (!prev[path]) return prev;
      const next = { ...prev };
      delete next[path];
      return next;
    });
  }

  function handleDiscard() {
    if (!isDirty) {
      toast.info('No unsaved changes to discard.');
      return;
    }
    setForm(savedSnapshot);
    setErrors({});
    toast.info('Unsaved changes discarded.');
  }

  function handleJumpToSection(id: string) {
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload = toSubmissionPayload(form);
    const parsed = siteSettingsSchema.safeParse(payload);

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.map(String).join('.') || 'form';
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      toast.error(
        parsed.error.issues[0]?.message ||
          'Please fix the highlighted fields before saving.'
      );
      scrollToFirstError();
      return;
    }

    setErrors({});

    startTransition(async () => {
      const result = await saveSiteSettings(payload);
      if (!result.success) {
        if (result.fieldErrors) {
          const serverErrors: Record<string, string> = {};
          for (const [key, messages] of Object.entries(result.fieldErrors)) {
            if (messages[0]) {
              serverErrors[key] = messages[0];
            }
          }
          setErrors(serverErrors);
          scrollToFirstError();
        }
        toast.error(result.message);
        return;
      }

      setSavedSnapshot(form);
      toast.success(result.message);
      router.refresh();
    });
  }

  const trimmedWhatsApp = form.whatsappNumber.trim();
  const isWhatsAppValidForTest = /^\d{8,15}$/.test(trimmedWhatsApp);
  const testWhatsAppHref = isWhatsAppValidForTest
    ? getWhatsAppLink(undefined, trimmedWhatsApp)
    : '';

  const previewTitle =
    form.defaultMetaTitle.trim() ||
    `${form.companyName.trim() || 'Zenvisoft'} — ${form.tagline.trim() || 'Custom Software, SaaS, Mobile & AI Product Studio'}`;
  const previewDescription =
    form.defaultMetaDescription.trim() ||
    form.shortDescription.trim() ||
    'Senior engineering team building SaaS, mobile, and AI products for startups and growing companies. Available worldwide.';
  const cleanSiteHost = siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');

  const envItems = [
    { label: 'Resend configured', ok: envStatus.resendConfigured },
    { label: 'Cloudinary configured', ok: envStatus.cloudinaryConfigured },
    { label: 'Database connected', ok: envStatus.databaseConnected },
    { label: 'Auth secret OK', ok: envStatus.authSecretOk },
  ];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Section Jump Bar */}
      <nav
        aria-label="Settings sections"
        className="sticky top-16 z-10 -mx-1 px-1 py-2 bg-console-bg/90 backdrop-blur-md border-b border-console-border overflow-x-auto no-scrollbar"
      >
        <div className="flex items-center gap-1.5 min-w-max">
          {SECTION_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleJumpToSection(tab.id)}
                className={cn(
                  'inline-flex items-center gap-2 h-9 px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
                  isActive
                    ? 'bg-blue-600/20 text-blue-300 border border-blue-500/35'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                )}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 1. Company */}
      <div id="section-company" className="scroll-mt-32">
        <FormSection
          title="Company"
          description="Core brand identity, footer description, logo, and browser favicon."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField
              id="companyName"
              label="Company name"
              required
              error={errors.companyName}
            >
              <FormInput
                id="companyName"
                value={form.companyName}
                error={errors.companyName}
                maxLength={120}
                placeholder="Zenvisoft"
                onChange={(e) => {
                  clearFieldError('companyName');
                  setForm((prev) => ({ ...prev, companyName: e.target.value }));
                }}
              />
            </FormField>

            <FormField
              id="tagline"
              label="Tagline"
              hint="Shown beside logo & in fallback titles"
              error={errors.tagline}
            >
              <FormInput
                id="tagline"
                value={form.tagline}
                error={errors.tagline}
                maxLength={160}
                placeholder="Software Company"
                onChange={(e) => {
                  clearFieldError('tagline');
                  setForm((prev) => ({ ...prev, tagline: e.target.value }));
                }}
              />
            </FormField>
          </div>

          <FormField
            id="shortDescription"
            label="Short description"
            hint={`${form.shortDescription.length} / ${SHORT_DESCRIPTION_MAX}`}
            error={errors.shortDescription}
          >
            <FormTextarea
              id="shortDescription"
              rows={3}
              maxLength={SHORT_DESCRIPTION_MAX}
              value={form.shortDescription}
              error={errors.shortDescription}
              placeholder="Senior engineering team building SaaS, mobile, and AI products for startups and growing companies. Available worldwide."
              onChange={(e) => {
                clearFieldError('shortDescription');
                setForm((prev) => ({
                  ...prev,
                  shortDescription: e.target.value,
                }));
              }}
            />
          </FormField>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-1">
            <div data-field-error={Boolean(errors.logo || errors['logo.url'])}>
              <ImageUploader
                label="Brand logo (optional)"
                folder="site"
                aspect="wide"
                value={form.logo}
                disabled={isPending}
                helpText="Displayed in the Navbar, Mobile Menu, and Footer. Leave empty to use the crisp default Zenvisoft mark."
                onChange={(asset) => {
                  clearFieldError('logo');
                  clearFieldError('logo.url');
                  setForm((prev) => ({ ...prev, logo: asset }));
                }}
              />
              {(errors.logo || errors['logo.url']) && (
                <p role="alert" className="text-xs font-medium text-rose-400 mt-1.5">
                  {errors.logo || errors['logo.url']}
                </p>
              )}
            </div>

            <div
              data-field-error={Boolean(
                errors.favicon || errors['favicon.url']
              )}
            >
              <ImageUploader
                label="Site favicon (optional)"
                folder="site"
                aspect="square"
                value={form.favicon}
                disabled={isPending}
                helpText="Square PNG/WebP icon (e.g. 64x64 or 180x180) used in browser tabs."
                onChange={(asset) => {
                  clearFieldError('favicon');
                  clearFieldError('favicon.url');
                  setForm((prev) => ({ ...prev, favicon: asset }));
                }}
              />
              {(errors.favicon || errors['favicon.url']) && (
                <p role="alert" className="text-xs font-medium text-rose-400 mt-1.5">
                  {errors.favicon || errors['favicon.url']}
                </p>
              )}
            </div>
          </div>
        </FormSection>
      </div>

      {/* 2. Contact */}
      <div id="section-contact" className="scroll-mt-32">
        <FormSection
          title="Contact"
          description="Public email, WhatsApp CTA destination, office address, and availability notes."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField
              id="email"
              label="Public contact email"
              hint="Hidden on the site if left empty"
              error={errors.email}
            >
              <FormInput
                id="email"
                type="email"
                value={form.email}
                error={errors.email}
                placeholder="inbox@zenvisoft.io"
                onChange={(e) => {
                  clearFieldError('email');
                  setForm((prev) => ({ ...prev, email: e.target.value }));
                }}
              />
            </FormField>

            <FormField
              id="whatsappNumber"
              label="WhatsApp number (digits only)"
              hint="Example: 8801XXXXXXXXX"
              error={errors.whatsappNumber}
            >
              <div className="flex items-center gap-2">
                <FormInput
                  id="whatsappNumber"
                  inputMode="numeric"
                  value={form.whatsappNumber}
                  error={errors.whatsappNumber}
                  placeholder="8801XXXXXXXXX"
                  onChange={(e) => {
                    clearFieldError('whatsappNumber');
                    setForm((prev) => ({
                      ...prev,
                      whatsappNumber: e.target.value,
                    }));
                  }}
                />
                {isWhatsAppValidForTest ? (
                  <a
                    href={testWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5 shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    <span>Test link</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    title="Enter 8 to 15 digits (country code + number, no +) to test"
                    className="h-11 px-3.5 rounded-xl border border-slate-800 bg-slate-900/60 text-xs font-semibold text-slate-500 inline-flex items-center gap-1.5 shrink-0 cursor-not-allowed"
                  >
                    <span>Test link</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Country code + number with no &quot;+&quot; or spaces (8 to 15
                digits). Example: <code className="text-slate-300">8801XXXXXXXXX</code>
              </p>
            </FormField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormField
              id="phoneDisplay"
              label="Display phone label (optional)"
              hint="Free text shown on contact cards & footer"
              error={errors.phoneDisplay}
            >
              <FormInput
                id="phoneDisplay"
                value={form.phoneDisplay}
                error={errors.phoneDisplay}
                maxLength={60}
                placeholder="+880 1571-320243"
                onChange={(e) => {
                  clearFieldError('phoneDisplay');
                  setForm((prev) => ({
                    ...prev,
                    phoneDisplay: e.target.value,
                  }));
                }}
              />
            </FormField>

            <FormField
              id="businessHours"
              label="Business hours (optional)"
              error={errors.businessHours}
            >
              <FormInput
                id="businessHours"
                value={form.businessHours}
                error={errors.businessHours}
                maxLength={140}
                placeholder="Mon – Fri, 9:00 AM – 6:00 PM (GMT+6)"
                onChange={(e) => {
                  clearFieldError('businessHours');
                  setForm((prev) => ({
                    ...prev,
                    businessHours: e.target.value,
                  }));
                }}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <FormField
              id="address"
              label="Street address (optional)"
              error={errors.address}
            >
              <FormInput
                id="address"
                value={form.address}
                error={errors.address}
                maxLength={240}
                placeholder="House 12, Road 5, Banani"
                onChange={(e) => {
                  clearFieldError('address');
                  setForm((prev) => ({ ...prev, address: e.target.value }));
                }}
              />
            </FormField>

            <FormField id="city" label="City (optional)" error={errors.city}>
              <FormInput
                id="city"
                value={form.city}
                error={errors.city}
                maxLength={100}
                placeholder="Dhaka"
                onChange={(e) => {
                  clearFieldError('city');
                  setForm((prev) => ({ ...prev, city: e.target.value }));
                }}
              />
            </FormField>

            <FormField
              id="country"
              label="Country (optional)"
              error={errors.country}
            >
              <FormInput
                id="country"
                value={form.country}
                error={errors.country}
                maxLength={100}
                placeholder="Bangladesh"
                onChange={(e) => {
                  clearFieldError('country');
                  setForm((prev) => ({ ...prev, country: e.target.value }));
                }}
              />
            </FormField>
          </div>

          <FormField
            id="timezoneNote"
            label="Timezone coverage note (optional)"
            error={errors.timezoneNote}
          >
            <FormInput
              id="timezoneNote"
              value={form.timezoneNote}
              error={errors.timezoneNote}
              maxLength={180}
              placeholder="We work across US, UK, EU & Middle East time zones."
              onChange={(e) => {
                clearFieldError('timezoneNote');
                setForm((prev) => ({ ...prev, timezoneNote: e.target.value }));
              }}
            />
          </FormField>
        </FormSection>
      </div>

      {/* 3. Social Links */}
      <div id="section-socials" className="scroll-mt-32">
        <FormSection
          title="Social links"
          description="Only profiles with a valid https:// URL are shown in the footer and included in Organization structured data."
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SOCIAL_FIELDS.map((social) => {
              const errorKey = `socials.${social.key}`;
              return (
                <FormField
                  key={social.key}
                  id={`socials-${social.key}`}
                  label={social.label}
                  error={errors[errorKey]}
                >
                  <FormInput
                    id={`socials-${social.key}`}
                    type="url"
                    value={form.socials[social.key]}
                    error={errors[errorKey]}
                    placeholder={social.placeholder}
                    onChange={(e) => {
                      clearFieldError(errorKey);
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        socials: { ...prev.socials, [social.key]: val },
                      }));
                    }}
                  />
                </FormField>
              );
            })}
          </div>
        </FormSection>
      </div>

      {/* 4. Stats */}
      <div id="section-stats" className="scroll-mt-32">
        <FormSection
          title="Stats"
          description="Verified company milestones for the optional public StatsStrip component."
        >
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 flex items-start gap-3">
            <AlertTriangle
              className="w-4 h-4 text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm text-amber-200 leading-relaxed">
              Only enter real numbers. Empty or zero values are hidden
              automatically.
            </p>
          </div>

          <FormCheckbox
            id="stats-showStats"
            label="Show stats on the website"
            description="When enabled, the StatsStrip component displays any non-zero metrics below."
            checked={form.stats.showStats}
            disabled={isPending}
            onChange={(checked) =>
              setForm((prev) => ({
                ...prev,
                stats: { ...prev.stats, showStats: checked },
              }))
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <FormField
              id="stats-clientsSatisfied"
              label="Clients served"
              error={errors['stats.clientsSatisfied']}
            >
              <FormInput
                id="stats-clientsSatisfied"
                type="number"
                min={0}
                step={1}
                value={form.stats.clientsSatisfied}
                error={errors['stats.clientsSatisfied']}
                placeholder="e.g. 25"
                onChange={(e) => {
                  clearFieldError('stats.clientsSatisfied');
                  setForm((prev) => ({
                    ...prev,
                    stats: { ...prev.stats, clientsSatisfied: e.target.value },
                  }));
                }}
              />
            </FormField>

            <FormField
              id="stats-projectsDelivered"
              label="Case studies delivered"
              error={errors['stats.projectsDelivered']}
            >
              <FormInput
                id="stats-projectsDelivered"
                type="number"
                min={0}
                step={1}
                value={form.stats.projectsDelivered}
                error={errors['stats.projectsDelivered']}
                placeholder="e.g. 40"
                onChange={(e) => {
                  clearFieldError('stats.projectsDelivered');
                  setForm((prev) => ({
                    ...prev,
                    stats: { ...prev.stats, projectsDelivered: e.target.value },
                  }));
                }}
              />
            </FormField>

            <FormField
              id="stats-yearsOfExperience"
              label="Years of experience"
              error={errors['stats.yearsOfExperience']}
            >
              <FormInput
                id="stats-yearsOfExperience"
                type="number"
                min={0}
                step={1}
                value={form.stats.yearsOfExperience}
                error={errors['stats.yearsOfExperience']}
                placeholder="e.g. 5"
                onChange={(e) => {
                  clearFieldError('stats.yearsOfExperience');
                  setForm((prev) => ({
                    ...prev,
                    stats: { ...prev.stats, yearsOfExperience: e.target.value },
                  }));
                }}
              />
            </FormField>

            <FormField
              id="stats-countriesServed"
              label="Countries served"
              error={errors['stats.countriesServed']}
            >
              <FormInput
                id="stats-countriesServed"
                type="number"
                min={0}
                step={1}
                value={form.stats.countriesServed}
                error={errors['stats.countriesServed']}
                placeholder="e.g. 8"
                onChange={(e) => {
                  clearFieldError('stats.countriesServed');
                  setForm((prev) => ({
                    ...prev,
                    stats: { ...prev.stats, countriesServed: e.target.value },
                  }));
                }}
              />
            </FormField>
          </div>
        </FormSection>
      </div>

      {/* 5. SEO */}
      <div id="section-seo" className="scroll-mt-32">
        <FormSection
          title="SEO"
          description="Default search engine metadata and social sharing preview image."
        >
          <FormField
            id="defaultMetaTitle"
            label="Default meta title"
            hint={`${form.defaultMetaTitle.length} / ${META_TITLE_MAX}`}
            error={errors.defaultMetaTitle}
          >
            <FormInput
              id="defaultMetaTitle"
              maxLength={META_TITLE_MAX}
              value={form.defaultMetaTitle}
              error={errors.defaultMetaTitle}
              placeholder="Zenvisoft — Custom Software, SaaS & AI Engineering"
              onChange={(e) => {
                clearFieldError('defaultMetaTitle');
                setForm((prev) => ({
                  ...prev,
                  defaultMetaTitle: e.target.value,
                }));
              }}
            />
          </FormField>

          <FormField
            id="defaultMetaDescription"
            label="Default meta description"
            hint={`${form.defaultMetaDescription.length} / ${META_DESCRIPTION_MAX}`}
            error={errors.defaultMetaDescription}
          >
            <FormTextarea
              id="defaultMetaDescription"
              rows={3}
              maxLength={META_DESCRIPTION_MAX}
              value={form.defaultMetaDescription}
              error={errors.defaultMetaDescription}
              placeholder="Senior engineering team building SaaS, mobile, and AI products for startups and growing companies."
              onChange={(e) => {
                clearFieldError('defaultMetaDescription');
                setForm((prev) => ({
                  ...prev,
                  defaultMetaDescription: e.target.value,
                }));
              }}
            />
          </FormField>

          {/* Live Google Search Result Preview */}
          <div className="rounded-2xl border border-slate-800 bg-[#050f26] p-4 sm:p-5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <span>Google Search Preview</span>
              <span>Desktop snippet</span>
            </div>
            <div className="rounded-xl bg-white p-4 text-left shadow-xs space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#202124]">
                <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-[#1d4ed8]">
                  <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <div className="leading-tight min-w-0">
                  <p className="font-medium text-xs text-[#202124] truncate">
                    {form.companyName.trim() || 'Zenvisoft'}
                  </p>
                  <p className="text-[11px] text-[#4d5156] truncate">
                    {siteUrl}
                  </p>
                </div>
              </div>
              <p className="text-base sm:text-lg font-normal text-[#1a0dab] leading-snug line-clamp-1 pt-0.5">
                {previewTitle}
              </p>
              <p className="text-xs sm:text-sm text-[#4d5156] leading-relaxed line-clamp-2">
                {previewDescription}
              </p>
            </div>
            <p className="text-[11px] text-slate-500">
              Child pages use the template{' '}
              <code className="text-slate-300">
                Page Title | {form.companyName.trim() || 'Zenvisoft'}
              </code>{' '}
              on <code className="text-slate-300">{cleanSiteHost}</code>.
            </p>
          </div>

          <div
            data-field-error={Boolean(
              errors.ogImage || errors['ogImage.url']
            )}
          >
            <ImageUploader
              label="Default Open Graph social share image (optional)"
              folder="site"
              aspect="video"
              value={form.ogImage}
              disabled={isPending}
              helpText="Ideal dimensions: 1200x630 px (JPEG, PNG, or WebP). Used when links are shared on LinkedIn, X, WhatsApp, and Facebook."
              onChange={(asset) => {
                clearFieldError('ogImage');
                clearFieldError('ogImage.url');
                setForm((prev) => ({ ...prev, ogImage: asset }));
              }}
            />
            {(errors.ogImage || errors['ogImage.url']) && (
              <p role="alert" className="text-xs font-medium text-rose-400 mt-1.5">
                {errors.ogImage || errors['ogImage.url']}
              </p>
            )}
          </div>
        </FormSection>
      </div>

      {/* 6. Footer & Announcement */}
      <div id="section-footer-announcement" className="scroll-mt-32">
        <FormSection
          title="Footer & Announcement"
          description="Customize the footer copyright line and optional top-of-site announcement bar."
        >
          <FormField
            id="footerText"
            label="Custom copyright / footer line (optional)"
            hint="Defaults to © <year> <Company Name>. All rights reserved."
            error={errors.footerText}
          >
            <FormInput
              id="footerText"
              maxLength={240}
              value={form.footerText}
              error={errors.footerText}
              placeholder={`© ${new Date().getFullYear()} ${form.companyName.trim() || 'Zenvisoft'}. All rights reserved.`}
              onChange={(e) => {
                clearFieldError('footerText');
                setForm((prev) => ({ ...prev, footerText: e.target.value }));
              }}
            />
          </FormField>

          <div className="border-t border-console-border pt-5 space-y-5">
            <FormCheckbox
              id="announcementEnabled"
              label="Enable top announcement bar"
              description="Displays a slim dismissible banner above the public navigation bar when announcement text is filled."
              checked={form.announcementEnabled}
              disabled={isPending}
              onChange={(checked) =>
                setForm((prev) => ({ ...prev, announcementEnabled: checked }))
              }
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField
                id="announcementText"
                label="Announcement text"
                hint={`${form.announcementText.length} / ${ANNOUNCEMENT_TEXT_MAX}`}
                error={errors.announcementText}
              >
                <FormInput
                  id="announcementText"
                  maxLength={ANNOUNCEMENT_TEXT_MAX}
                  value={form.announcementText}
                  error={errors.announcementText}
                  placeholder="Now booking Q1 engineering sprints — schedule a free architecture call"
                  onChange={(e) => {
                    clearFieldError('announcementText');
                    setForm((prev) => ({
                      ...prev,
                      announcementText: e.target.value,
                    }));
                  }}
                />
              </FormField>

              <FormField
                id="announcementLink"
                label="Announcement link (optional)"
                hint="Internal /path or https:// URL"
                error={errors.announcementLink}
              >
                <FormInput
                  id="announcementLink"
                  value={form.announcementLink}
                  error={errors.announcementLink}
                  placeholder="/contact"
                  onChange={(e) => {
                    clearFieldError('announcementLink');
                    setForm((prev) => ({
                      ...prev,
                      announcementLink: e.target.value,
                    }));
                  }}
                />
              </FormField>
            </div>
          </div>
        </FormSection>
      </div>

      {/* Read-only Environment Status Card */}
      <section className="rounded-2xl border border-console-border bg-console-card/85 p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-console-border pb-3.5">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white inline-flex items-center gap-2">
              <ShieldCheck
                className="w-4 h-4 text-blue-400"
                aria-hidden="true"
              />
              <span>Environment status</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              API keys and secrets are managed in your .env file, not here.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-slate-800/80 text-slate-300 border border-white/10">
            Read-only
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {envItems.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-800 bg-[#071430]/75 px-3.5 py-3 flex items-center justify-between gap-2.5"
            >
              <span className="text-xs font-medium text-slate-200">
                {item.label}
              </span>
              {item.ok ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Ready</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 shrink-0">
                  <XCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Missing</span>
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      <StickyFormActions
        onCancel={handleDiscard}
        cancelLabel="Discard"
        submitLabel="Save Changes"
        isSubmitting={isPending}
        isDirty={isDirty}
      />
    </form>
  );
}

