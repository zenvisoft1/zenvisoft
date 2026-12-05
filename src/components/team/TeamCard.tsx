import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  FacebookIcon,
  GithubIcon,
  LinkedinIcon,
} from '@/components/ui/SocialIcons';
import type { PublicTeamMemberDTO } from '@/lib/data/team';
import { isNextOptimizableImage } from '@/lib/service-icons';
import { getAvatarThemeConfig } from '@/lib/team-themes';
import { cn } from '@/lib/utils';

export interface TeamCardProps {
  member: PublicTeamMemberDTO;
  /** Used in the admin form live preview so arbitrary unsaved URLs never error */
  unoptimizedPreview?: boolean;
}

export function TeamCard({
  member,
  unoptimizedPreview = false,
}: TeamCardProps) {
  const theme = getAvatarThemeConfig(member.avatarTheme);
  const displayName = member.fullName || 'Team Member';
  const displayRole = member.roleTitle || 'Role Title';
  const hasPhoto = Boolean(member.photoUrl?.trim());
  const bioText = member.bio?.trim() || '';
  const profileSlug = member.slug?.trim() || member.id;
  const profileHref =
    !unoptimizedPreview && profileSlug && profileSlug !== 'preview'
      ? `/team/${encodeURIComponent(profileSlug)}`
      : null;

  const socialItems = [
    member.socials.linkedin
      ? {
          href: member.socials.linkedin,
          label: `${displayName} on LinkedIn`,
          Icon: LinkedinIcon,
        }
      : null,
    member.socials.github
      ? {
          href: member.socials.github,
          label: `${displayName} on GitHub`,
          Icon: GithubIcon,
        }
      : null,
    member.socials.facebook
      ? {
          href: member.socials.facebook,
          label: `${displayName} on Facebook`,
          Icon: FacebookIcon,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const mediaContent = hasPhoto ? (
    <Image
      src={member.photoUrl}
      alt={displayName}
      fill
      loading="lazy"
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      unoptimized={
        unoptimizedPreview || !isNextOptimizableImage(member.photoUrl)
      }
      className="h-full w-full object-cover object-top lg:group-hover:scale-105 transition-transform duration-500 ease-out"
    />
  ) : (
    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 select-none">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_60%)]" />
      <div
        className={cn(
          'relative w-24 h-24 rounded-3xl bg-white/12 border backdrop-blur-md flex items-center justify-center shadow-2xl ring-4',
          theme.ringClass,
          theme.textClass
        )}
      >
        <span className="text-3xl font-black tracking-wider uppercase">
          {member.initials || 'ZV'}
        </span>
      </div>
    </div>
  );

  return (
    <article className="group flex min-w-0 h-full w-full flex-col break-words border border-solid border-gray-300 bg-white p-6 pb-4 lg:px-4 lg:pt-4 xl:px-6 xl:pt-6 text-sm leading-2 text-gray-700 shadow-xs hover:-translate-y-1 hover:shadow-md hover:border-blue-300/80 transition-all duration-300">
      {profileHref ? (
        <Link
          href={profileHref}
          aria-label={`View ${displayName} profile`}
          className={cn(
            'relative aspect-square w-full overflow-hidden block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2',
            theme.gradientClass
          )}
        >
          {mediaContent}
        </Link>
      ) : (
        <div
          className={cn(
            'relative aspect-square w-full overflow-hidden',
            theme.gradientClass
          )}
        >
          {mediaContent}
        </div>
      )}

      <div className="mt-6 flex min-w-0 flex-1 flex-col">
        <h3 className="text-base font-semibold text-blue-600 break-words">
          {profileHref ? (
            <Link
              href={profileHref}
              className="hover:text-[#01163B] hover:underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] rounded-xs"
            >
              {displayName}
            </Link>
          ) : (
            displayName
          )}
        </h3>
        <p className="mt-2 text-sm text-gray-700 break-words">{displayRole}</p>

        {member.specialtyTag && (
          <span className="mt-2 inline-flex w-fit max-w-full items-center px-2.5 py-1 rounded-lg bg-[#01163B]/[0.06] text-[#01163B] text-[11px] font-semibold">
            <span className="truncate">{member.specialtyTag}</span>
          </span>
        )}

        {bioText && (
          <p
            title={bioText}
            className="mt-2 text-sm text-gray-600 leading-relaxed line-clamp-2 break-words"
          >
            {bioText}
          </p>
        )}

        {(socialItems.length > 0 || profileHref) && (
          <div className="mt-auto pt-4 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {socialItems.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 min-w-8 min-h-8 rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-[#01163B] hover:border-[#01163B] hover:text-white inline-flex items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>

            {profileHref && (
              <Link
                href={profileHref}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#01163B] hover:text-blue-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] rounded-md px-1 py-0.5 ml-auto"
              >
                <span>View profile</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
