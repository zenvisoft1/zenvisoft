'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  createTeamMember,
  updateTeamMember,
} from '@/app/actions/team';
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
import { TeamCard } from '@/components/team/TeamCard';
import type {
  AdminTeamMemberDTO,
  PublicTeamMemberDTO,
} from '@/lib/data/team';
import { slugify } from '@/lib/slugify';
import {
  AVATAR_THEME_OPTIONS,
  deriveTeamInitials,
  TEAM_DEPARTMENTS,
} from '@/lib/team-themes';
import { cn } from '@/lib/utils';
import {
  createTeamMemberSchema,
  TEAM_BIO_MAX_LENGTH,
  TEAM_FULL_BIO_MAX_LENGTH,
} from '@/lib/validations/team';
import type { AvatarTheme, ImageAsset, TeamDepartment } from '@/types';

export interface TeamMemberFormProps {
  mode: 'create' | 'edit';
  initialData?: AdminTeamMemberDTO;
  defaultOrder?: number;
}

interface PortfolioDraft {
  company: string;
  summary: string;
  url: string;
}

interface ExperienceStatDraft {
  skill: string;
  years: string;
}

interface WorkExperienceDraft {
  role: string;
  company: string;
  period: string;
  highlightsText: string;
  technologiesText: string;
}

interface ProjectHistoryDraft {
  title: string;
  role: string;
  period: string;
  description: string;
  technologiesText: string;
  url: string;
}

interface EducationDraft {
  degree: string;
  institution: string;
  period: string;
  description: string;
}

interface SkillGroupDraft {
  category: string;
  itemsText: string;
}

const DEPARTMENT_SELECT_OPTIONS = TEAM_DEPARTMENTS.map((dept) => ({
  value: dept,
  label: dept,
}));

function splitCommaList(raw: string): string[] {
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitLineList(raw: string): string[] {
  return raw
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function TeamMemberForm({
  mode,
  initialData,
  defaultOrder = 1,
}: TeamMemberFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);

  const [photo, setPhoto] = useState<ImageAsset | null>(
    initialData?.photo?.url ? initialData.photo : null
  );
  const [fullName, setFullName] = useState(initialData?.fullName ?? '');
  const [slug, setSlug] = useState(initialData?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initialData?.slug));
  const [roleTitle, setRoleTitle] = useState(initialData?.roleTitle ?? '');
  const [department, setDepartment] = useState<TeamDepartment>(
    initialData?.department ?? 'Development'
  );
  const [specialtyTag, setSpecialtyTag] = useState(
    initialData?.specialtyTag ?? ''
  );
  const [initials, setInitials] = useState(initialData?.initials ?? '');
  const [initialsTouched, setInitialsTouched] = useState(
    Boolean(initialData?.initials)
  );
  const [avatarTheme, setAvatarTheme] = useState<AvatarTheme>(
    initialData?.avatarTheme ?? 'teal'
  );
  const [bio, setBio] = useState(initialData?.bio ?? '');

  // Extended Public Profile Fields
  const [fullBio, setFullBio] = useState(initialData?.fullBio ?? '');
  const [location, setLocation] = useState(initialData?.location ?? '');
  const [memberSince, setMemberSince] = useState(
    initialData?.memberSince ?? ''
  );
  const [isVerified, setIsVerified] = useState<boolean>(
    initialData?.isVerified ?? true
  );
  const [verifiedLabel, setVerifiedLabel] = useState(
    initialData?.verifiedLabel ?? ''
  );
  const [isAvailable, setIsAvailable] = useState<boolean>(
    initialData?.isAvailable ?? true
  );
  const [availabilityText, setAvailabilityText] = useState(
    initialData?.availabilityText ?? ''
  );
  const [expertiseText, setExpertiseText] = useState(
    (initialData?.expertise ?? []).join(', ')
  );

  const [portfolioHighlights, setPortfolioHighlights] = useState<
    PortfolioDraft[]
  >(initialData?.portfolioHighlights ?? []);
  const [experienceStats, setExperienceStats] = useState<
    ExperienceStatDraft[]
  >(initialData?.experienceStats ?? []);
  const [workExperience, setWorkExperience] = useState<WorkExperienceDraft[]>(
    (initialData?.workExperience ?? []).map((item) => ({
      role: item.role,
      company: item.company,
      period: item.period,
      highlightsText: item.highlights.join('\n'),
      technologiesText: item.technologies.join(', '),
    }))
  );
  const [projectHistory, setProjectHistory] = useState<ProjectHistoryDraft[]>(
    (initialData?.projectHistory ?? []).map((item) => ({
      title: item.title,
      role: item.role,
      period: item.period,
      description: item.description,
      technologiesText: item.technologies.join(', '),
      url: item.url,
    }))
  );
  const [education, setEducation] = useState<EducationDraft[]>(
    initialData?.education ?? []
  );
  const [skills, setSkills] = useState<SkillGroupDraft[]>(
    (initialData?.skills ?? []).map((item) => ({
      category: item.category,
      itemsText: item.items.join(', '),
    }))
  );

  const [github, setGithub] = useState(initialData?.socials.github ?? '');
  const [linkedin, setLinkedin] = useState(
    initialData?.socials.linkedin ?? ''
  );
  const [facebook, setFacebook] = useState(
    initialData?.socials.facebook ?? ''
  );
  const [order, setOrder] = useState<string>(
    String(initialData?.order ?? defaultOrder)
  );
  const [isVisible, setIsVisible] = useState<boolean>(
    initialData?.isVisible ?? true
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const initialSnapshot = useMemo(
    () =>
      JSON.stringify({
        photoUrl: initialData?.photo?.url ?? '',
        fullName: initialData?.fullName ?? '',
        slug: initialData?.slug ?? '',
        roleTitle: initialData?.roleTitle ?? '',
        department: initialData?.department ?? 'Development',
        specialtyTag: initialData?.specialtyTag ?? '',
        initials: initialData?.initials ?? '',
        avatarTheme: initialData?.avatarTheme ?? 'teal',
        bio: initialData?.bio ?? '',
        fullBio: initialData?.fullBio ?? '',
        location: initialData?.location ?? '',
        memberSince: initialData?.memberSince ?? '',
        isVerified: initialData?.isVerified ?? true,
        verifiedLabel: initialData?.verifiedLabel ?? '',
        isAvailable: initialData?.isAvailable ?? true,
        availabilityText: initialData?.availabilityText ?? '',
        expertiseText: (initialData?.expertise ?? []).join(', '),
        portfolioHighlights: initialData?.portfolioHighlights ?? [],
        experienceStats: initialData?.experienceStats ?? [],
        workExperience: (initialData?.workExperience ?? []).map((item) => ({
          role: item.role,
          company: item.company,
          period: item.period,
          highlightsText: item.highlights.join('\n'),
          technologiesText: item.technologies.join(', '),
        })),
        projectHistory: (initialData?.projectHistory ?? []).map((item) => ({
          title: item.title,
          role: item.role,
          period: item.period,
          description: item.description,
          technologiesText: item.technologies.join(', '),
          url: item.url,
        })),
        education: initialData?.education ?? [],
        skills: (initialData?.skills ?? []).map((item) => ({
          category: item.category,
          itemsText: item.items.join(', '),
        })),
        github: initialData?.socials.github ?? '',
        linkedin: initialData?.socials.linkedin ?? '',
        facebook: initialData?.socials.facebook ?? '',
        order: String(initialData?.order ?? defaultOrder),
        isVisible: initialData?.isVisible ?? true,
      }),
    [initialData, defaultOrder]
  );

  const currentSnapshot = JSON.stringify({
    photoUrl: photo?.url ?? '',
    fullName,
    slug,
    roleTitle,
    department,
    specialtyTag,
    initials,
    avatarTheme,
    bio,
    fullBio,
    location,
    memberSince,
    isVerified,
    verifiedLabel,
    isAvailable,
    availabilityText,
    expertiseText,
    portfolioHighlights,
    experienceStats,
    workExperience,
    projectHistory,
    education,
    skills,
    github,
    linkedin,
    facebook,
    order,
    isVisible,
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

  function handleFullNameChange(nextName: string) {
    setFullName(nextName);
    if (!initialsTouched) {
      setInitials(nextName.trim() ? deriveTeamInitials(nextName) : '');
    }
    if (!slugTouched) {
      setSlug(nextName.trim() ? slugify(nextName) : '');
    }
  }

  function handleSlugChange(rawVal: string) {
    const cleaned = rawVal
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-');
    setSlug(cleaned);
    setSlugTouched(cleaned.length > 0);
  }

  function handleInitialsChange(rawVal: string) {
    const cleaned = rawVal
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 3);
    setInitials(cleaned);
    setInitialsTouched(cleaned.length > 0);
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

    const resolvedInitials =
      initials.trim().toUpperCase() ||
      (fullName.trim() ? deriveTeamInitials(fullName) : '');

    const payload = {
      fullName: fullName.trim(),
      slug: slug.trim().replace(/^-+|-+$/g, ''),
      roleTitle: roleTitle.trim(),
      department,
      specialtyTag: specialtyTag.trim(),
      initials: resolvedInitials,
      avatarTheme,
      photo: photo ?? { url: '', publicId: '' },
      bio: bio.trim(),
      fullBio: fullBio.trim(),
      location: location.trim(),
      memberSince: memberSince.trim(),
      isVerified,
      verifiedLabel: verifiedLabel.trim(),
      isAvailable,
      availabilityText: availabilityText.trim(),
      expertise: splitCommaList(expertiseText),
      portfolioHighlights: portfolioHighlights
        .filter((item) => item.company.trim() !== '')
        .map((item) => ({
          company: item.company.trim(),
          summary: item.summary.trim(),
          url: item.url.trim(),
        })),
      experienceStats: experienceStats
        .filter((item) => item.skill.trim() !== '' && item.years.trim() !== '')
        .map((item) => ({
          skill: item.skill.trim(),
          years: item.years.trim(),
        })),
      workExperience: workExperience
        .filter(
          (item) =>
            item.role.trim() !== '' &&
            item.company.trim() !== '' &&
            item.period.trim() !== ''
        )
        .map((item) => ({
          role: item.role.trim(),
          company: item.company.trim(),
          period: item.period.trim(),
          highlights: splitLineList(item.highlightsText),
          technologies: splitCommaList(item.technologiesText),
        })),
      projectHistory: projectHistory
        .filter((item) => item.title.trim() !== '')
        .map((item) => ({
          title: item.title.trim(),
          role: item.role.trim(),
          period: item.period.trim(),
          description: item.description.trim(),
          technologies: splitCommaList(item.technologiesText),
          url: item.url.trim(),
        })),
      education: education
        .filter(
          (item) =>
            item.degree.trim() !== '' && item.institution.trim() !== ''
        )
        .map((item) => ({
          degree: item.degree.trim(),
          institution: item.institution.trim(),
          period: item.period.trim(),
          description: item.description.trim(),
        })),
      skills: skills
        .filter(
          (item) =>
            item.category.trim() !== '' &&
            splitCommaList(item.itemsText).length > 0
        )
        .map((item) => ({
          category: item.category.trim(),
          items: splitCommaList(item.itemsText),
        })),
      socials: {
        github: github.trim(),
        linkedin: linkedin.trim(),
        facebook: facebook.trim(),
      },
      order: order.trim() === '' ? defaultOrder : Number(order),
      isVisible,
    };

    const parsed = createTeamMemberSchema.safeParse(payload);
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
          'Please fix the highlighted fields.',
        { id: 'team-form-error' }
      );
      scrollToFirstError(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const result =
        mode === 'create'
          ? await createTeamMember(parsed.data)
          : await updateTeamMember(initialData!.id, parsed.data);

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
        toast.error(result.message, { id: 'team-form-error' });
        scrollToFirstError(serverErrors);
        return;
      }

      toast.success(result.message);
      router.push('/dashboard/team');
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
      !window.confirm(
        'You have unsaved changes. Leave without saving?'
      )
    ) {
      return;
    }
    router.push('/dashboard/team');
  }

  const effectivePreviewInitials =
    initials.trim().toUpperCase() ||
    (fullName.trim() ? deriveTeamInitials(fullName) : 'ZV');

  const parsedExpertisePreview = splitCommaList(expertiseText);

  const livePreviewMember: PublicTeamMemberDTO = {
    id: initialData?.id ?? 'preview',
    slug: slug.trim() || slugify(fullName || 'team-member'),
    fullName: fullName.trim() || 'Alex Rivera',
    roleTitle: roleTitle.trim() || 'Principal Software Architect',
    department,
    specialtyTag:
      specialtyTag.trim() || 'Distributed Cloud & Next.js Systems',
    initials: effectivePreviewInitials,
    avatarTheme,
    photoUrl: photo?.url ?? '',
    bio:
      bio.trim() ||
      'Designs resilient full-stack platforms and mentors engineering squads across international launches.',
    fullBio: fullBio.trim(),
    location: location.trim(),
    memberSince: memberSince.trim(),
    isVerified,
    verifiedLabel: verifiedLabel.trim(),
    isAvailable,
    availabilityText: availabilityText.trim(),
    expertise: parsedExpertisePreview,
    portfolioHighlights: [],
    experienceStats: [],
    workExperience: [],
    projectHistory: [],
    education: [],
    skills: [],
    socials: {
      github: github.trim(),
      linkedin: linkedin.trim(),
      facebook: facebook.trim(),
    },
    order: Number(order) || defaultOrder,
  };

  return (
    <form ref={formRef} onSubmit={(e) => void handleSubmit(e)} noValidate>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Sections */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Photo & Avatar Theme */}
          <FormSection
            title="Profile Photo & Fallback Avatar"
            description="Upload a square or portrait photo, or choose a brand color swatch for the initials fallback."
          >
            <ImageUploader
              label="Profile Photo"
              name="photo"
              folder="team"
              aspect="square"
              value={photo}
              onChange={setPhoto}
              helpText="Portrait or square image recommended (JPEG, PNG, WebP, or AVIF up to 5 MB), or paste a direct HTTPS URL."
            />

            <div className="space-y-2.5 pt-2">
              <span className="block text-xs sm:text-sm font-semibold text-slate-200">
                Avatar Theme Color (Fallback when no photo)
              </span>
              <div
                role="radiogroup"
                aria-label="Avatar Theme Color"
                className="grid grid-cols-2 sm:grid-cols-4 gap-3"
              >
                {AVATAR_THEME_OPTIONS.map((swatch) => {
                  const selected = avatarTheme === swatch.value;
                  return (
                    <button
                      key={swatch.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setAvatarTheme(swatch.value)}
                      className={cn(
                        'rounded-2xl border p-3 flex flex-col items-center gap-2.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400',
                        selected
                          ? 'border-blue-500 bg-blue-500/10 ring-1 ring-blue-500/40'
                          : 'border-slate-800 bg-[#071430]/70 hover:border-slate-700'
                      )}
                    >
                      <div
                        className={cn(
                          'relative w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-sm tracking-wider uppercase shadow-md',
                          swatch.gradientClass,
                          swatch.textClass
                        )}
                      >
                        <span>{effectivePreviewInitials}</span>
                        {selected && (
                          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center shadow">
                            <Check className="w-3 h-3" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-semibold text-slate-200">
                        {swatch.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </FormSection>

          {/* 2. Core Member Details */}
          <FormSection
            title="Member Details"
            description="Core profile information displayed on the public team cards and profile header."
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField
                id="team-fullName"
                label="Full Name"
                required
                error={fieldErrors.fullName}
              >
                <FormInput
                  id="team-fullName"
                  name="fullName"
                  required
                  value={fullName}
                  onChange={(e) => handleFullNameChange(e.target.value)}
                  placeholder="e.g. Shipon Chowdhury"
                  error={fieldErrors.fullName}
                />
              </FormField>

              <FormField
                id="team-roleTitle"
                label="Role Title"
                required
                error={fieldErrors.roleTitle}
              >
                <FormInput
                  id="team-roleTitle"
                  name="roleTitle"
                  required
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="e.g. Co-Founder & Full-Stack Developer"
                  error={fieldErrors.roleTitle}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField
                id="team-slug"
                label="Profile URL Slug"
                hint="Auto-generated"
                error={fieldErrors.slug}
              >
                <FormInput
                  id="team-slug"
                  name="slug"
                  value={slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="shipon-chowdhury"
                  className="font-mono text-xs"
                  error={fieldErrors.slug}
                />
              </FormField>

              <FormField
                id="team-specialtyTag"
                label="Specialty Tag"
                hint="Shown on card pill"
                error={fieldErrors.specialtyTag}
              >
                <FormInput
                  id="team-specialtyTag"
                  name="specialtyTag"
                  maxLength={120}
                  value={specialtyTag}
                  onChange={(e) => setSpecialtyTag(e.target.value)}
                  placeholder="e.g. JavaScript Expert"
                  error={fieldErrors.specialtyTag}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <FormField
                id="team-department"
                label="Department"
                required
                error={fieldErrors.department}
              >
                <FormSelect
                  id="team-department"
                  name="department"
                  value={department}
                  onChange={(e) =>
                    setDepartment(e.target.value as TeamDepartment)
                  }
                  options={DEPARTMENT_SELECT_OPTIONS}
                  error={fieldErrors.department}
                />
              </FormField>

              <FormField
                id="team-initials"
                label="Initials (2–3 chars)"
                hint="Auto-filled"
                error={fieldErrors.initials}
              >
                <FormInput
                  id="team-initials"
                  name="initials"
                  maxLength={3}
                  value={initials}
                  onChange={(e) => handleInitialsChange(e.target.value)}
                  placeholder={effectivePreviewInitials}
                  className="uppercase font-mono tracking-wider"
                  error={fieldErrors.initials}
                />
              </FormField>

              <FormField
                id="team-order"
                label="Display Order"
                error={fieldErrors.order}
              >
                <FormInput
                  id="team-order"
                  name="order"
                  type="number"
                  min={0}
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  error={fieldErrors.order}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField
                id="team-location"
                label="Location"
                error={fieldErrors.location}
              >
                <FormInput
                  id="team-location"
                  name="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Dhaka, Bangladesh"
                  error={fieldErrors.location}
                />
              </FormField>

              <FormField
                id="team-memberSince"
                label="Member Since"
                error={fieldErrors.memberSince}
              >
                <FormInput
                  id="team-memberSince"
                  name="memberSince"
                  value={memberSince}
                  onChange={(e) => setMemberSince(e.target.value)}
                  placeholder="e.g. June 2024"
                  error={fieldErrors.memberSince}
                />
              </FormField>
            </div>

            <FormField
              id="team-bio"
              label="Card Short Bio"
              hint={
                <span
                  className={cn(
                    'font-mono',
                    bio.length > TEAM_BIO_MAX_LENGTH
                      ? 'text-rose-400 font-semibold'
                      : 'text-slate-400'
                  )}
                >
                  {bio.length} / {TEAM_BIO_MAX_LENGTH}
                </span>
              }
              error={fieldErrors.bio}
            >
              <FormTextarea
                id="team-bio"
                name="bio"
                maxLength={TEAM_BIO_MAX_LENGTH}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Short summary shown on the team card..."
                error={fieldErrors.bio}
              />
            </FormField>

            <FormField
              id="team-fullBio"
              label="Full Profile Bio (Detail Page)"
              hint={
                <span className="font-mono text-slate-400">
                  {fullBio.length} / {TEAM_FULL_BIO_MAX_LENGTH}
                </span>
              }
              error={fieldErrors.fullBio}
            >
              <FormTextarea
                id="team-fullBio"
                name="fullBio"
                maxLength={TEAM_FULL_BIO_MAX_LENGTH}
                rows={4}
                value={fullBio}
                onChange={(e) => setFullBio(e.target.value)}
                placeholder="Comprehensive biography shown on the member's dedicated profile page. Falls back to Short Bio if blank."
                error={fieldErrors.fullBio}
              />
            </FormField>

            <FormField
              id="team-expertise"
              label="Expertise Chips (comma-separated)"
              hint="Shown in the Expertise section on /team/[slug]"
              error={fieldErrors.expertise}
            >
              <FormInput
                id="team-expertise"
                name="expertiseText"
                value={expertiseText}
                onChange={(e) => setExpertiseText(e.target.value)}
                placeholder="e.g. Full-stack, Next.js, TypeScript, Node.js, PostgreSQL, AWS"
                error={fieldErrors.expertise}
              />
              {parsedExpertisePreview.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {parsedExpertisePreview.map((tag, idx) => (
                    <span
                      key={`${tag}-${idx}`}
                      className="px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-[11px] font-medium text-blue-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-3 rounded-xl border border-slate-800 bg-[#071430]/50 p-4">
                <FormCheckbox
                  id="team-isVerified"
                  label="Verified Expert Badge"
                  description="Shows green Verified Expert checkmark."
                  checked={isVerified}
                  onChange={setIsVerified}
                />
                {isVerified && (
                  <FormInput
                    id="team-verifiedLabel"
                    value={verifiedLabel}
                    onChange={(e) => setVerifiedLabel(e.target.value)}
                    placeholder={`Verified Expert in ${department}`}
                  />
                )}
              </div>

              <div className="space-y-3 rounded-xl border border-slate-800 bg-[#071430]/50 p-4">
                <FormCheckbox
                  id="team-isAvailable"
                  label="Available for Hire"
                  description="Shows availability dot under photo."
                  checked={isAvailable}
                  onChange={setIsAvailable}
                />
                <FormInput
                  id="team-availabilityText"
                  value={availabilityText}
                  onChange={(e) => setAvailabilityText(e.target.value)}
                  placeholder="Optional custom status text"
                />
              </div>
            </div>
          </FormSection>

          {/* 3. Portfolio Highlights & Experience Stats */}
          <FormSection
            title="Portfolio Highlights & Experience Stats"
            description="Appears in the 2-column summary strip below the profile bio."
          >
            {/* Portfolio Highlights */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-semibold text-slate-200">
                  Portfolio Highlights
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPortfolioHighlights((prev) => [
                      ...prev,
                      { company: '', summary: '', url: '' },
                    ])
                  }
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-blue-500/35 bg-blue-500/15 hover:bg-blue-500/25 text-xs font-semibold text-blue-200 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Highlight</span>
                </button>
              </div>

              {portfolioHighlights.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No portfolio highlights added yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {portfolioHighlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-800 bg-[#071430]/60 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-400">
                          Highlight #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setPortfolioHighlights((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          aria-label={`Remove highlight ${idx + 1}`}
                          className="text-xs text-rose-400 hover:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FormInput
                          value={item.company}
                          onChange={(e) =>
                            setPortfolioHighlights((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, company: e.target.value }
                                  : row
                              )
                            )
                          }
                          placeholder="Company or Project Name"
                        />
                        <FormInput
                          type="url"
                          value={item.url}
                          onChange={(e) =>
                            setPortfolioHighlights((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, url: e.target.value } : row
                              )
                            )
                          }
                          placeholder="https://... (optional)"
                        />
                      </div>

                      <FormInput
                        value={item.summary}
                        onChange={(e) =>
                          setPortfolioHighlights((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, summary: e.target.value }
                                : row
                            )
                          )
                        }
                        placeholder="Key technologies & summary (e.g. React, Next.js, AWS, Stripe...)"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Experience Stats */}
            <div className="space-y-3 pt-3 border-t border-console-border">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-semibold text-slate-200">
                  Skill Experience Pills
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setExperienceStats((prev) => [
                      ...prev,
                      { skill: '', years: '' },
                    ])
                  }
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-blue-500/35 bg-blue-500/15 hover:bg-blue-500/25 text-xs font-semibold text-blue-200 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Skill Years</span>
                </button>
              </div>

              {experienceStats.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No experience badges added yet (e.g. React — 5 years).
                </p>
              ) : (
                <div className="space-y-2.5">
                  {experienceStats.map((stat, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2.5 items-center"
                    >
                      <div className="col-span-6">
                        <FormInput
                          value={stat.skill}
                          onChange={(e) =>
                            setExperienceStats((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, skill: e.target.value } : row
                              )
                            )
                          }
                          placeholder="Skill (e.g. React)"
                        />
                      </div>
                      <div className="col-span-4">
                        <FormInput
                          value={stat.years}
                          onChange={(e) =>
                            setExperienceStats((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, years: e.target.value } : row
                              )
                            )
                          }
                          placeholder="5 years"
                        />
                      </div>
                      <div className="col-span-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            setExperienceStats((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          aria-label={`Remove skill ${idx + 1}`}
                          className="h-10 w-10 rounded-lg border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </FormSection>

          {/* 4. Work Experience Timeline */}
          <FormSection
            title="Work Experience"
            description="Chronological roles shown in the timeline section on the detail page."
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setWorkExperience((prev) => [
                    ...prev,
                    {
                      role: '',
                      company: '',
                      period: '',
                      highlightsText: '',
                      technologiesText: '',
                    },
                  ])
                }
                className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-blue-500/35 bg-blue-500/15 hover:bg-blue-500/25 text-xs font-semibold text-blue-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Work Experience</span>
              </button>
            </div>

            {workExperience.length === 0 ? (
              <p className="text-xs text-slate-500">
                No work history added yet.
              </p>
            ) : (
              <div className="space-y-4">
                {workExperience.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-[#071430]/60 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-300">
                        Position #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setWorkExperience((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-xs text-rose-400 hover:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <FormInput
                        value={item.role}
                        onChange={(e) =>
                          setWorkExperience((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, role: e.target.value } : row
                            )
                          )
                        }
                        placeholder="Role (e.g. Senior AI Engineer)"
                      />
                      <FormInput
                        value={item.company}
                        onChange={(e) =>
                          setWorkExperience((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, company: e.target.value }
                                : row
                            )
                          )
                        }
                        placeholder="Company"
                      />
                      <FormInput
                        value={item.period}
                        onChange={(e) =>
                          setWorkExperience((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, period: e.target.value }
                                : row
                            )
                          )
                        }
                        placeholder="2023 - PRESENT"
                      />
                    </div>

                    <FormTextarea
                      rows={3}
                      value={item.highlightsText}
                      onChange={(e) =>
                        setWorkExperience((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, highlightsText: e.target.value }
                              : row
                          )
                        )
                      }
                      placeholder="Key achievements (one bullet point per line)"
                    />

                    <FormInput
                      value={item.technologiesText}
                      onChange={(e) =>
                        setWorkExperience((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, technologiesText: e.target.value }
                              : row
                          )
                        )
                      }
                      placeholder="Technologies (comma-separated, e.g. React, Next.js, AWS)"
                    />
                  </div>
                ))}
              </div>
            )}
          </FormSection>

          {/* 5. Project History, Education & Categorized Skills */}
          <FormSection
            title="Project History, Education & Skills"
            description="Expandable accordion sections on the member's public profile."
          >
            {/* Project History */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-semibold text-slate-200">
                  Project History
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setProjectHistory((prev) => [
                      ...prev,
                      {
                        title: '',
                        role: '',
                        period: '',
                        description: '',
                        technologiesText: '',
                        url: '',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-blue-500/35 bg-blue-500/15 hover:bg-blue-500/25 text-xs font-semibold text-blue-200 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Project</span>
                </button>
              </div>

              {projectHistory.map((proj, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-[#071430]/60 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-300">
                      Project #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setProjectHistory((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="text-xs text-rose-400 hover:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormInput
                      value={proj.title}
                      onChange={(e) =>
                        setProjectHistory((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, title: e.target.value } : row
                          )
                        )
                      }
                      placeholder="Project Title"
                    />
                    <FormInput
                      value={proj.role}
                      onChange={(e) =>
                        setProjectHistory((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, role: e.target.value } : row
                          )
                        )
                      }
                      placeholder="Role (e.g. Lead Architect)"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <FormInput
                      value={proj.period}
                      onChange={(e) =>
                        setProjectHistory((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, period: e.target.value } : row
                          )
                        )
                      }
                      placeholder="Year / Period (optional)"
                    />
                    <FormInput
                      type="url"
                      value={proj.url}
                      onChange={(e) =>
                        setProjectHistory((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, url: e.target.value } : row
                          )
                        )
                      }
                      placeholder="https://... (optional)"
                    />
                  </div>

                  <FormTextarea
                    rows={2}
                    value={proj.description}
                    onChange={(e) =>
                      setProjectHistory((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? { ...row, description: e.target.value }
                            : row
                        )
                      )
                    }
                    placeholder="Concise summary of project impact and architecture..."
                  />

                  <FormInput
                    value={proj.technologiesText}
                    onChange={(e) =>
                      setProjectHistory((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? { ...row, technologiesText: e.target.value }
                            : row
                        )
                      )
                    }
                    placeholder="Technologies (comma-separated)"
                  />
                </div>
              ))}
            </div>

            {/* Education */}
            <div className="space-y-3 pt-3 border-t border-console-border">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-semibold text-slate-200">
                  Education
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEducation((prev) => [
                      ...prev,
                      {
                        degree: '',
                        institution: '',
                        period: '',
                        description: '',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-blue-500/35 bg-blue-500/15 hover:bg-blue-500/25 text-xs font-semibold text-blue-200 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Education</span>
                </button>
              </div>

              {education.map((edu, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-[#071430]/60 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-300">
                      Education #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setEducation((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-xs text-rose-400 hover:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <FormInput
                      value={edu.degree}
                      onChange={(e) =>
                        setEducation((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, degree: e.target.value } : row
                          )
                        )
                      }
                      placeholder="B.Sc. in Computer Science"
                    />
                    <FormInput
                      value={edu.institution}
                      onChange={(e) =>
                        setEducation((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, institution: e.target.value }
                              : row
                          )
                        )
                      }
                      placeholder="University / Institution"
                    />
                    <FormInput
                      value={edu.period}
                      onChange={(e) =>
                        setEducation((prev) =>
                          prev.map((row, i) =>
                            i === idx ? { ...row, period: e.target.value } : row
                          )
                        )
                      }
                      placeholder="2018 - 2022"
                    />
                  </div>

                  <FormInput
                    value={edu.description}
                    onChange={(e) =>
                      setEducation((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? { ...row, description: e.target.value }
                            : row
                        )
                      )
                    }
                    placeholder="Optional honors or focus area"
                  />
                </div>
              ))}
            </div>

            {/* Categorized Skills */}
            <div className="space-y-3 pt-3 border-t border-console-border">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm font-semibold text-slate-200">
                  Categorized Skills (Optional)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSkills((prev) => [
                      ...prev,
                      { category: '', itemsText: '' },
                    ])
                  }
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-blue-500/35 bg-blue-500/15 hover:bg-blue-500/25 text-xs font-semibold text-blue-200 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Skill Group</span>
                </button>
              </div>

              {skills.map((grp, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                >
                  <div className="sm:col-span-4">
                    <FormInput
                      value={grp.category}
                      onChange={(e) =>
                        setSkills((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, category: e.target.value }
                              : row
                          )
                        )
                      }
                      placeholder="Category (e.g. Languages)"
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <FormInput
                      value={grp.itemsText}
                      onChange={(e) =>
                        setSkills((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? { ...row, itemsText: e.target.value }
                              : row
                          )
                        )
                      }
                      placeholder="TypeScript, Python, SQL"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setSkills((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Remove skill group ${idx + 1}`}
                      className="h-10 w-10 rounded-lg border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </FormSection>

          {/* 6. Social Profiles & Visibility */}
          <FormSection
            title="Social Profiles & Visibility"
            description="Optional HTTPS links matching github.com, linkedin.com, and facebook.com."
          >
            <div className="grid grid-cols-1 gap-4">
              {(github.toLowerCase().includes('facebook.com') ||
                github.toLowerCase().includes('fb.com') ||
                facebook.toLowerCase().includes('github.com')) && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-amber-200">
                    Your GitHub and Facebook URLs look swapped between the two
                    boxes.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const prevGithub = github;
                      const prevFacebook = facebook;
                      setGithub(prevFacebook);
                      setFacebook(prevGithub);
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next['socials.github'];
                        delete next['socials.facebook'];
                        return next;
                      });
                      toast.dismiss('team-form-error');
                    }}
                    className="h-8 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-xs font-semibold text-amber-100 transition-colors cursor-pointer"
                  >
                    Swap GitHub &amp; Facebook
                  </button>
                </div>
              )}

              <FormField
                id="team-linkedin"
                label="LinkedIn URL"
                error={fieldErrors['socials.linkedin']}
              >
                <FormInput
                  id="team-linkedin"
                  name="socials.linkedin"
                  type="url"
                  value={linkedin}
                  onChange={(e) => {
                    setLinkedin(e.target.value);
                    if (fieldErrors['socials.linkedin']) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next['socials.linkedin'];
                        return next;
                      });
                    }
                  }}
                  placeholder="https://www.linkedin.com/in/username"
                  error={fieldErrors['socials.linkedin']}
                />
              </FormField>

              <FormField
                id="team-github"
                label="GitHub URL"
                error={fieldErrors['socials.github']}
              >
                <FormInput
                  id="team-github"
                  name="socials.github"
                  type="url"
                  value={github}
                  onChange={(e) => {
                    setGithub(e.target.value);
                    if (fieldErrors['socials.github']) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next['socials.github'];
                        return next;
                      });
                    }
                  }}
                  placeholder="https://github.com/username"
                  error={fieldErrors['socials.github']}
                />
              </FormField>

              <FormField
                id="team-facebook"
                label="Facebook URL"
                error={fieldErrors['socials.facebook']}
              >
                <FormInput
                  id="team-facebook"
                  name="socials.facebook"
                  type="url"
                  value={facebook}
                  onChange={(e) => {
                    setFacebook(e.target.value);
                    if (fieldErrors['socials.facebook']) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next['socials.facebook'];
                        return next;
                      });
                    }
                  }}
                  placeholder="https://www.facebook.com/username"
                  error={fieldErrors['socials.facebook']}
                />
              </FormField>
            </div>

            <div className="pt-2">
              <FormCheckbox
                id="team-isVisible"
                label="Visible on Public Website"
                description="When enabled, this profile appears in the Team section on the Team and About pages."
                checked={isVisible}
                onChange={setIsVisible}
              />
            </div>
          </FormSection>
        </div>

        {/* Right: Live Public Card Preview */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Live Public Card Preview
                </h2>
                <p className="text-xs text-slate-400">
                  Public URL: /team/{livePreviewMember.slug || 'member'}
                </p>
              </div>
              <span
                className={cn(
                  'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                  isVisible
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-slate-500/15 text-slate-400 border-slate-600/30'
                )}
              >
                {isVisible ? 'Visible' : 'Hidden'}
              </span>
            </div>

            <div className="rounded-2xl bg-slate-100 p-5">
              <div className="max-w-xs mx-auto">
                <TeamCard member={livePreviewMember} unoptimizedPreview />
              </div>
            </div>
          </div>
        </aside>
      </div>

      <StickyFormActions
        onCancel={handleCancel}
        submitLabel={mode === 'create' ? 'Add Member' : 'Save Changes'}
        isSubmitting={isSubmitting}
        isDirty={isDirty}
      />
    </form>
  );
}
