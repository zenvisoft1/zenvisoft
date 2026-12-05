import React from 'react';
import Image from 'next/image';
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
  featured?: boolean;
  /** Used in the admin form live preview so arbitrary unsaved URLs never error */
  unoptimizedPreview?: boolean;
}

export function TeamCard({
  member,
  featured = false,
  unoptimizedPreview = false,
}: TeamCardProps) {
  const theme = getAvatarThemeConfig(member.avatarTheme);
  const displayName = member.fullName || 'Team Member';
  const displayRole = member.roleTitle || 'Role Title';
  const hasPhoto = Boolean(member.photoUrl?.trim());
  const bioText = member.bio?.trim() || '';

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

  return (
    <article
      className={cn(
        'group rounded-3xl border border-zinc-200/80 bg-white overflow-hidden flex flex-col h-full shadow-xs hover:-translate-y-1 hover:shadow-lg hover:border-[#01163B]/25 focus-within:ring-2 focus-within:ring-[#01163B]/35 focus-within:ring-offset-2 transition-all duration-300',
        featured && 'sm:flex-row lg:flex-col xl:flex-row'
      )}
    >
      {/* Portrait / Initials Avatar Media — fixed 4:5 aspect ratio for every member */}
      <div
        className={cn(
          'relative overflow-hidden shrink-0 aspect-[4/5]',
          theme.gradientClass,
          featured
            ? 'w-full rounded-t-3xl sm:w-56 sm:rounded-t-none sm:rounded-l-3xl lg:w-full lg:rounded-t-3xl lg:rounded-bl-none xl:w-60 xl:rounded-t-none xl:rounded-l-3xl'
            : 'w-full rounded-t-3xl'
        )}
      >
        {hasPhoto ? (
          <Image
            src={member.photoUrl}
            alt={displayName}
            fill
            loading="lazy"
            sizes={
              featured
                ? '(max-width: 640px) 100vw, (max-width: 1024px) 240px, 320px'
                : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw'
            }
            unoptimized={
              unoptimizedPreview || !isNextOptimizableImage(member.photoUrl)
            }
            className="object-cover object-top lg:group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 select-none">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_60%)]" />
            <div
              className={cn(
                'relative w-24 h-24 rounded-3xl bg-white/12 border backdrop-blur-md flex items-center justify-center shadow-2xl ring-4 lg:group-hover:scale-105 transition-transform duration-500 ease-out',
                theme.ringClass,
                theme.textClass
              )}
            >
              <span className="text-3xl font-black tracking-wider uppercase">
                {member.initials || 'ZV'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Member Info Body */}
      <div className="p-6 flex-1 flex flex-col min-w-0">
        <div className="flex flex-col gap-2 min-w-0">
          <div>
            <h3 className="text-lg font-semibold text-zinc-900 leading-snug break-words">
              {displayName}
            </h3>
            <p className="text-sm font-semibold text-blue-600 mt-0.5 break-words">
              {displayRole}
            </p>
          </div>

          {member.specialtyTag && (
            <span className="inline-flex w-fit max-w-full items-center px-2.5 py-1 rounded-lg bg-[#01163B]/[0.06] text-[#01163B] text-[11px] font-semibold">
              <span className="truncate">{member.specialtyTag}</span>
            </span>
          )}

          {bioText && (
            <p
              title={bioText}
              className="text-sm text-gray-600 leading-relaxed line-clamp-3 min-h-[4.25rem] mt-1 break-words overflow-hidden"
            >
              {bioText}
            </p>
          )}
        </div>

        {/* Social Links pinned to bottom */}
        {socialItems.length > 0 && (
          <div className="mt-auto pt-4 border-t border-zinc-100 flex flex-wrap items-center gap-2.5">
            {socialItems.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-10 h-10 min-w-10 min-h-10 rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-[#01163B] hover:border-[#01163B] hover:text-white inline-flex items-center justify-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
