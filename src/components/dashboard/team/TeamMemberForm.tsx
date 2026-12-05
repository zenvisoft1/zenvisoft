'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check } from 'lucide-react';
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
import {
  AVATAR_THEME_OPTIONS,
  deriveTeamInitials,
  TEAM_DEPARTMENTS,
} from '@/lib/team-themes';
import { cn } from '@/lib/utils';
import {
  createTeamMemberSchema,
  TEAM_BIO_MAX_LENGTH,
} from '@/lib/validations/team';
import type { AvatarTheme, ImageAsset, TeamDepartment } from '@/types';

export interface TeamMemberFormProps {
  mode: 'create' | 'edit';
  initialData?: AdminTeamMemberDTO;
  defaultOrder?: number;
}

const DEPARTMENT_SELECT_OPTIONS = TEAM_DEPARTMENTS.map((dept) => ({
  value: dept,
  label: dept,
}));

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
        roleTitle: initialData?.roleTitle ?? '',
        department: initialData?.department ?? 'Development',
        specialtyTag: initialData?.specialtyTag ?? '',
        initials: initialData?.initials ?? '',
        avatarTheme: initialData?.avatarTheme ?? 'teal',
        bio: initialData?.bio ?? '',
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
    roleTitle,
    department,
    specialtyTag,
    initials,
    avatarTheme,
    bio,
    github,
    linkedin,
    facebook,
    order,
    isVisible,
  });

  const isDirty = initialSnapshot !== currentSnapshot;

  // Warn before closing/reloading browser tab with unsaved changes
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
      roleTitle: roleTitle.trim(),
      department,
      specialtyTag: specialtyTag.trim(),
      initials: resolvedInitials,
      avatarTheme,
      photo: photo ?? { url: '', publicId: '' },
      bio: bio.trim(),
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

  const livePreviewMember: PublicTeamMemberDTO = {
    id: initialData?.id ?? 'preview',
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
          {/* a) Profile Photo & c) Avatar Theme Color Swatches */}
          <FormSection
            title="Profile Photo & Fallback Avatar"
            description="Upload a square portrait or choose a brand color swatch for the initials avatar when no photo is set."
          >
            <ImageUploader
              label="Profile Photo"
              name="photo"
              folder="team"
              aspect="square"
              value={photo}
              onChange={setPhoto}
              helpText="Square 1:1 portrait recommended (JPEG, PNG, WebP, or AVIF up to 5 MB), or paste a direct HTTPS URL."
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

          {/* b) Identity & Role & d) Bio */}
          <FormSection
            title="Member Details"
            description="Core profile information displayed on the public team cards."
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
                  placeholder="e.g. Arif Rahman"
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
                  placeholder="e.g. Head of Engineering"
                  error={fieldErrors.roleTitle}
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

            <FormField
              id="team-specialtyTag"
              label="Specialty Tag"
              hint="Optional highlight badge"
              error={fieldErrors.specialtyTag}
            >
              <FormInput
                id="team-specialtyTag"
                name="specialtyTag"
                maxLength={120}
                value={specialtyTag}
                onChange={(e) => setSpecialtyTag(e.target.value)}
                placeholder="e.g. 10+ yrs Cloud & Distributed SaaS"
                error={fieldErrors.specialtyTag}
              />
            </FormField>

            <FormField
              id="team-bio"
              label="Short Bio / Description"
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
                placeholder="Concise summary of engineering focus, domain expertise, and leadership impact..."
                error={fieldErrors.bio}
              />
            </FormField>
          </FormSection>

          {/* e) Social Profiles & f) Visibility */}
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

        {/* g) Live Side-by-Side Public Card Preview */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <div className="rounded-2xl border border-console-border bg-console-card/85 p-5 space-y-4">
            <div className="flex items-center justify-between">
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
                  'px-2.5 py-0.5 rounded-full text-[11px] font-semibold border',
                  isVisible
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-slate-500/15 text-slate-400 border-slate-600/30'
                )}
              >
                {isVisible ? 'Visible' : 'Hidden'}
              </span>
            </div>

            {/* Light Public Surface Preview Stage */}
            <div className="rounded-2xl bg-slate-100 p-5">
              <div className="max-w-xs mx-auto">
                <TeamCard member={livePreviewMember} unoptimizedPreview />
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky Bottom Action Bar */}
      <StickyFormActions
        onCancel={handleCancel}
        submitLabel={mode === 'create' ? 'Add Member' : 'Save Changes'}
        isSubmitting={isSubmitting}
        isDirty={isDirty}
      />
    </form>
  );
}

