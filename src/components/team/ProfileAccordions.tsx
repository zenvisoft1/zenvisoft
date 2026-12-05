'use client';

import React, { useState } from 'react';
import {
  Briefcase,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Layers,
  Share2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  FacebookIcon,
  GithubIcon,
  LinkedinIcon,
} from '@/components/ui/SocialIcons';
import type { PublicTeamMemberDTO } from '@/lib/data/team';
import { cn } from '@/lib/utils';

interface AccordionItemProps {
  id: string;
  title: string;
  icon: React.ReactNode;
  defaultOpen?: boolean;
  count?: number;
  children: React.ReactNode;
}

function AccordionSection({
  id,
  title,
  icon,
  defaultOpen = false,
  count,
  children,
}: AccordionItemProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const panelId = `${id}-panel`;

  return (
    <section className="border-t border-zinc-200">
      <h2 className="m-0">
        <button
          id={id}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((prev) => !prev)}
          className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] rounded-lg"
        >
          <span className="flex items-center gap-2.5 text-lg font-bold text-zinc-900 group-hover:text-[#01163B] transition-colors">
            {icon}
            <span>{title}</span>
            {typeof count === 'number' && count > 0 && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                {count}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              'w-5 h-5 text-zinc-500 transition-transform duration-200 shrink-0',
              isOpen && 'rotate-180 text-[#01163B]'
            )}
            aria-hidden="true"
          />
        </button>
      </h2>

      {isOpen && (
        <div id={panelId} role="region" aria-labelledby={id} className="pb-8">
          {children}
        </div>
      )}
    </section>
  );
}

export interface ProfileAccordionsProps {
  member: PublicTeamMemberDTO;
  profileUrl: string;
}

export function ProfileAccordions({
  member,
  profileUrl,
}: ProfileAccordionsProps) {
  const [copied, setCopied] = useState(false);

  const hasWork = member.workExperience.length > 0;
  const hasProjects = member.projectHistory.length > 0;
  const hasEducation = member.education.length > 0;
  const hasSkills = member.skills.length > 0 || member.expertise.length > 0;

  const displaySkillGroups =
    member.skills.length > 0
      ? member.skills
      : member.expertise.length > 0
        ? [{ category: 'Core Expertise', items: member.expertise }]
        : [];

  const socialItems = [
    member.socials.linkedin
      ? {
          href: member.socials.linkedin,
          label: `${member.fullName} on LinkedIn`,
          Icon: LinkedinIcon,
        }
      : null,
    member.socials.github
      ? {
          href: member.socials.github,
          label: `${member.fullName} on GitHub`,
          Icon: GithubIcon,
        }
      : null,
    member.socials.facebook
      ? {
          href: member.socials.facebook,
          label: `${member.fullName} on Facebook`,
          Icon: FacebookIcon,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  async function handleCopyProfileLink() {
    try {
      const targetUrl =
        typeof window !== 'undefined' ? window.location.href : profileUrl;
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      toast.success('Profile link copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Unable to copy link automatically.');
    }
  }

  return (
    <div className="space-y-0">
      {/* Work Experience Timeline (open by default) */}
      {hasWork && (
        <AccordionSection
          id="section-work-experience"
          title="Work Experience"
          count={member.workExperience.length}
          defaultOpen={true}
          icon={
            <Briefcase className="w-5 h-5 text-blue-600 shrink-0" aria-hidden="true" />
          }
        >
          <ol className="relative space-y-8 before:content-[''] before:absolute before:left-[5px] before:top-2 before:bottom-2 before:w-px before:bg-zinc-200">
            {member.workExperience.map((item, idx) => (
              <li
                key={`${item.company}-${item.role}-${idx}`}
                className="relative pl-7"
              >
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white"
                />

                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <div>
                    <h3 className="text-base font-bold text-zinc-900">
                      {item.role}
                    </h3>
                    <p className="text-sm font-medium text-zinc-600">
                      {item.company}
                    </p>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500 shrink-0">
                    {item.period}
                  </span>
                </div>

                {item.highlights.length > 0 && (
                  <ul className="mt-3 space-y-1.5 text-sm text-zinc-700 leading-relaxed list-disc pl-4">
                    {item.highlights.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {item.technologies.length > 0 && (
                  <p className="mt-3 text-xs text-zinc-500 leading-relaxed">
                    <span className="font-semibold text-zinc-600">
                      Technologies:{' '}
                    </span>
                    {item.technologies.join(', ')}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </AccordionSection>
      )}

      {/* Project History */}
      {hasProjects && (
        <AccordionSection
          id="section-project-history"
          title="Project History"
          count={member.projectHistory.length}
          defaultOpen={!hasWork}
          icon={
            <FolderKanban
              className="w-5 h-5 text-blue-600 shrink-0"
              aria-hidden="true"
            />
          }
        >
          <div className="grid grid-cols-1 gap-4">
            {member.projectHistory.map((proj, idx) => (
              <div
                key={`${proj.title}-${idx}`}
                className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-5 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-zinc-900 flex items-center gap-2 flex-wrap">
                      <span>{proj.title}</span>
                      {proj.url && proj.url.startsWith('https://') && (
                        <a
                          href={proj.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] rounded-xs"
                        >
                          <span>View</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </h3>
                    {proj.role && (
                      <p className="text-xs font-medium text-zinc-600 mt-0.5">
                        {proj.role}
                      </p>
                    )}
                  </div>
                  {proj.period && (
                    <span className="text-xs font-semibold text-zinc-500 shrink-0">
                      {proj.period}
                    </span>
                  )}
                </div>

                {proj.description && (
                  <p className="text-sm text-zinc-700 leading-relaxed">
                    {proj.description}
                  </p>
                )}

                {proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {proj.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 rounded-full bg-white border border-zinc-200 text-[11px] font-medium text-zinc-700"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </AccordionSection>
      )}

      {/* Education */}
      {hasEducation && (
        <AccordionSection
          id="section-education"
          title="Education"
          count={member.education.length}
          defaultOpen={!hasWork && !hasProjects}
          icon={
            <GraduationCap
              className="w-5 h-5 text-blue-600 shrink-0"
              aria-hidden="true"
            />
          }
        >
          <div className="space-y-4">
            {member.education.map((edu, idx) => (
              <div
                key={`${edu.institution}-${edu.degree}-${idx}`}
                className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4"
              >
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-zinc-900">
                    {edu.degree}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 mt-0.5">
                    {edu.institution}
                  </p>
                  {edu.description && (
                    <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
                      {edu.description}
                    </p>
                  )}
                </div>
                {edu.period && (
                  <span className="text-xs font-semibold text-zinc-500 shrink-0">
                    {edu.period}
                  </span>
                )}
              </div>
            ))}
          </div>
        </AccordionSection>
      )}

      {/* Skills */}
      {hasSkills && (
        <AccordionSection
          id="section-skills"
          title="Skills"
          defaultOpen={!hasWork && !hasProjects && !hasEducation}
          icon={
            <Layers
              className="w-5 h-5 text-blue-600 shrink-0"
              aria-hidden="true"
            />
          }
        >
          <div className="space-y-4">
            {displaySkillGroups.map((group, idx) => (
              <div key={`${group.category}-${idx}`} className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="px-3 py-1 rounded-full border border-zinc-200 bg-white text-xs font-medium text-zinc-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </AccordionSection>
      )}

      {/* Bottom Share & Social Links Bar */}
      <div className="border-t border-zinc-200 pt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600 uppercase tracking-wider">
            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Share</span>
          </span>

          <button
            type="button"
            onClick={() => void handleCopyProfileLink()}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-zinc-200 bg-white hover:border-[#01163B]/40 hover:text-[#01163B] text-xs font-semibold text-zinc-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy profile link</span>
              </>
            )}
          </button>

          {socialItems.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="w-9 h-9 rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-[#01163B] hover:border-[#01163B] hover:text-white inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]"
            >
              <Icon className="w-4 h-4" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

