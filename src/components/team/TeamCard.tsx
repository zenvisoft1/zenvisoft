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
        'group rounded-3xl border border-zinc-200/80 bg-white overflow-hidden flex flex-col shadow-2xs hover:-translate-y-1.5 hover:shadow-xl hover:border-[#01163B]/25 transition-all duration-300 h-full',
        featured && 'sm:flex-row lg:flex-col xl:flex-row'
      )}
    >
      {/* Portrait / Initials Avatar Media */}
      <div
        className={cn(
          'relative overflow-hidden shrink-0',
          theme.gradientClass,
          featured
            ? 'aspect-[4/5] sm:w-56 sm:aspect-auto lg:w-full lg:aspect-[4/4.5] xl:w-60 xl:aspect-auto'
            : 'aspect-[4/4.5] w-full'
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
                : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw'
            }
            unoptimized={
              unoptimizedPreview || !isNextOptimizableImage(member.photoUrl)
            }
            className="object-cover group-hover:scale-105 transition-transform duration-500"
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
        )}

        {/* Department Pill */}
        <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide bg-[#01163B]/85 text-white border border-white/15 backdrop-blur-xs">
          {member.department}
        </span>
      </div>

      {/* Member Info Body */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-zinc-900 leading-snug">
              {displayName}
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-blue-600 mt-0.5">
              {displayRole}
            </p>
          </div>

          {member.specialtyTag && (
            <span className="inline-flex w-fit items-center px-2.5 py-1 rounded-lg bg-[#01163B]/[0.06] text-[#01163B] text-[11px] font-semibold">
              {member.specialtyTag}
            </span>
          )}

          {member.bio && (
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed line-clamp-3 mt-1">
              {member.bio}
            </p>
          )}
        </div>

        {/* Social Links */}
        {socialItems.length > 0 && (
          <div className="pt-3.5 border-t border-zinc-100 flex items-center gap-2">
            {socialItems.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="w-9 h-9 rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-[#01163B] hover:border-[#01163B] hover:text-white inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2"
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
