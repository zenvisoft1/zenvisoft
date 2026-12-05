import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Code2,
  ExternalLink,
  MapPin,
} from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { ProfileAccordions } from '@/components/team/ProfileAccordions';
import { getPublicSettings } from '@/lib/data/settings';
import {
  getVisibleTeam,
  getVisibleTeamMemberBySlugOrId,
} from '@/lib/data/team';
import { PROJECT_BLUR_DATA_URL } from '@/lib/image-blur';
import { isNextOptimizableImage } from '@/lib/service-icons';
import { getAvatarThemeConfig } from '@/lib/team-themes';
import { cn } from '@/lib/utils';

interface TeamMemberDetailPageProps {
  params: Promise<{ slug: string }>;
}

function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
    'http://localhost:3000'
  );
}

export async function generateMetadata({
  params,
}: TeamMemberDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const member = await getVisibleTeamMemberBySlugOrId(slug);

  if (!member) {
    return {
      title: 'Team Member Not Found',
    };
  }

  const siteUrl = getSiteUrl();
  const resolvedSlug = member.slug || member.id;
  const canonicalUrl = `${siteUrl}/team/${encodeURIComponent(resolvedSlug)}`;
  const description = (member.fullBio || member.bio || member.roleTitle).slice(
    0,
    160
  );

  return {
    title: `${member.fullName} — ${member.roleTitle}`,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${member.fullName} — ${member.roleTitle}`,
      description,
      url: canonicalUrl,
      type: 'profile',
      images: member.photoUrl ? [{ url: member.photoUrl }] : undefined,
    },
  };
}

export async function generateStaticParams() {
  const members = await getVisibleTeam();
  return members.map((m) => ({ slug: m.slug || m.id }));
}

export default async function TeamMemberDetailPage({
  params,
}: TeamMemberDetailPageProps) {
  const { slug } = await params;
  const [member, settings] = await Promise.all([
    getVisibleTeamMemberBySlugOrId(slug),
    getPublicSettings(),
  ]);

  if (!member) {
    notFound();
  }

  const theme = getAvatarThemeConfig(member.avatarTheme);
  const firstName = member.fullName.split(/\s+/)[0] || member.fullName;
  const resolvedSlug = member.slug || member.id;
  const canonicalUrl = `${getSiteUrl()}/team/${encodeURIComponent(resolvedSlug)}`;
  const fullBioText = member.fullBio?.trim() || member.bio?.trim() || '';
  const verifiedText =
    member.verifiedLabel?.trim() ||
    `Verified Expert in ${member.department || 'Engineering'}`;
  const availabilityLabel =
    member.availabilityText?.trim() ||
    (member.isAvailable
      ? `${firstName} is available for hire`
      : `${firstName} is currently on a client engagement`);

  const hasPortfolio = member.portfolioHighlights.length > 0;
  const hasExperienceStats = member.experienceStats.length > 0;

  return (
    <div className="flex flex-col w-full bg-white">
      <section className="py-10 sm:py-14">
        <Container>
          <div className="max-w-5xl mx-auto space-y-10">
            {/* Top Profile Header (Left Photo + Availability Card, Right Bio & Expertise) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left Column: Photo + Availability Bar */}
              <div className="md:col-span-4 lg:col-span-4 space-y-3">
                <div
                  className={cn(
                    'relative aspect-[4/5] w-full rounded-2xl overflow-hidden border border-zinc-200 shadow-sm',
                    theme.gradientClass
                  )}
                >
                  {member.photoUrl ? (
                    <Image
                      src={member.photoUrl}
                      alt={member.fullName}
                      fill
                      priority
                      placeholder="blur"
                      blurDataURL={PROJECT_BLUR_DATA_URL}
                      sizes="(max-width: 768px) 100vw, 320px"
                      unoptimized={!isNextOptimizableImage(member.photoUrl)}
                      className="object-cover object-top"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center p-6 select-none">
                      <div
                        className={cn(
                          'w-28 h-28 rounded-3xl bg-white/15 border backdrop-blur-md flex items-center justify-center shadow-2xl ring-4',
                          theme.ringClass,
                          theme.textClass
                        )}
                      >
                        <span className="text-4xl font-black tracking-wider uppercase">
                          {member.initials || 'ZV'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Availability + Primary Hire CTA Box */}
                <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 px-3 py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'w-2 h-2 rounded-full shrink-0',
                        member.isAvailable ? 'bg-emerald-500' : 'bg-amber-500'
                      )}
                    />
                    <span
                      title={availabilityLabel}
                      className="text-[11px] font-medium text-zinc-700 whitespace-nowrap truncate"
                    >
                      {availabilityLabel}
                    </span>
                  </div>

                  <Link
                    href="/contact"
                    className="ml-auto inline-flex items-center justify-center gap-1 h-8 px-2.5 rounded-lg bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] hover:from-[#051e4d] hover:to-[#092b6d] text-white text-[11px] font-semibold shadow-sm shadow-[#01163B]/25 transition-all shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
                  >
                    <span>Hire {firstName}</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* Right Column: Name, Badges, Meta, Expertise & Bio */}
              <div className="md:col-span-8 lg:col-span-8 space-y-6">
                <div className="space-y-2.5">
                  <h1 className="text-3xl sm:text-4xl font-bold text-blue-700 tracking-tight">
                    {member.fullName}
                  </h1>

                  {member.isVerified && (
                    <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                      <BadgeCheck
                        className="w-4 h-4 text-emerald-600 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{verifiedText}</span>
                    </p>
                  )}

                  <div className="pt-1 space-y-1.5 text-sm text-zinc-600">
                    <p className="flex items-center gap-2">
                      <Code2
                        className="w-4 h-4 text-zinc-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-medium text-zinc-800">
                        {member.roleTitle}
                      </span>
                      {member.specialtyTag && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#01163B]/[0.06] text-[#01163B] text-xs font-semibold">
                          {member.specialtyTag}
                        </span>
                      )}
                    </p>

                    {member.location && (
                      <p className="flex items-center gap-2">
                        <MapPin
                          className="w-4 h-4 text-zinc-400 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{member.location}</span>
                      </p>
                    )}

                    <p className="flex items-center gap-2">
                      <Calendar
                        className="w-4 h-4 text-zinc-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {member.memberSince
                          ? `${settings.companyName} member since ${member.memberSince}`
                          : `${settings.companyName} • ${member.department} Team`}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Expertise Tags */}
                {member.expertise.length > 0 && (
                  <div className="space-y-2.5 pt-2 border-t border-zinc-100">
                    <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">
                      Expertise
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {member.expertise.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 rounded-full border border-zinc-200 bg-white text-xs font-medium text-zinc-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bio */}
                {fullBioText && (
                  <div className="space-y-2 pt-2 border-t border-zinc-100">
                    <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-400">
                      Bio
                    </h2>
                    <p className="text-sm sm:text-[15px] text-zinc-700 leading-relaxed whitespace-pre-line">
                      {fullBioText}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Middle 2-Column Strip: Portfolio & Experience */}
            {(hasPortfolio || hasExperienceStats) && (
              <div className="border-t border-zinc-200 pt-8 grid grid-cols-1 md:grid-cols-12 gap-8">
                {hasPortfolio && (
                  <div
                    className={cn(
                      'space-y-4',
                      hasExperienceStats ? 'md:col-span-6' : 'md:col-span-12'
                    )}
                  >
                    <h2 className="text-lg font-bold text-zinc-900">
                      Portfolio
                    </h2>
                    <div className="space-y-4">
                      {member.portfolioHighlights.map((item, idx) => (
                        <div key={`${item.company}-${idx}`} className="space-y-1">
                          {item.url && item.url.startsWith('https://') ? (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] rounded-xs"
                            >
                              <span>{item.company}</span>
                              <ExternalLink
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                            </a>
                          ) : (
                            <h3 className="text-sm font-semibold text-blue-700">
                              {item.company}
                            </h3>
                          )}
                          {item.summary && (
                            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                              {item.summary}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {hasExperienceStats && (
                  <div
                    className={cn(
                      'space-y-4',
                      hasPortfolio ? 'md:col-span-6' : 'md:col-span-12'
                    )}
                  >
                    <h2 className="text-lg font-bold text-zinc-900">
                      Experience
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {member.experienceStats.map((stat, idx) => (
                        <span
                          key={`${stat.skill}-${idx}`}
                          className="inline-flex items-center px-3.5 py-1.5 rounded-full border border-zinc-200 bg-white text-xs font-medium text-zinc-700 shadow-2xs"
                        >
                          <strong className="font-semibold text-zinc-900">
                            {stat.skill}
                          </strong>
                          <span className="mx-1.5 text-zinc-400">-</span>
                          <span>{stat.years}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Work Experience, Project History, Education, Skills Accordions + Share */}
            <ProfileAccordions member={member} profileUrl={canonicalUrl} />
          </div>
        </Container>
      </section>
    </div>
  );
}

