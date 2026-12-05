'use client';

import React, { useMemo, useState } from 'react';
import { Reveal } from '@/components/services/Reveal';
import type { PublicTeamMemberDTO } from '@/lib/data/team';
import { TEAM_DEPARTMENTS } from '@/lib/team-themes';
import { cn } from '@/lib/utils';
import type { TeamDepartment } from '@/types';
import { TeamCard } from './TeamCard';

export interface TeamFilterGridProps {
  members: PublicTeamMemberDTO[];
  showFilter?: boolean;
}

type FilterOption = 'All' | TeamDepartment;

export function TeamFilterGrid({
  members,
  showFilter = true,
}: TeamFilterGridProps) {
  const [activeDepartment, setActiveDepartment] =
    useState<FilterOption>('All');

  const availableDepartments = useMemo(() => {
    const present = new Set(members.map((m) => m.department));
    return TEAM_DEPARTMENTS.filter((dept) => present.has(dept));
  }, [members]);

  const filteredMembers = useMemo(() => {
    if (activeDepartment === 'All') return members;
    return members.filter((m) => m.department === activeDepartment);
  }, [members, activeDepartment]);

  const leadershipMembers = useMemo(
    () => filteredMembers.filter((m) => m.department === 'Leadership'),
    [filteredMembers]
  );

  const regularMembers = useMemo(
    () => filteredMembers.filter((m) => m.department !== 'Leadership'),
    [filteredMembers]
  );

  return (
    <div className="space-y-12">
      {/* Department Filter Chips */}
      {showFilter && availableDepartments.length > 1 && (
        <div
          role="tablist"
          aria-label="Filter team by department"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {(['All', ...availableDepartments] as FilterOption[]).map((tab) => {
            const active = activeDepartment === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveDepartment(tab)}
                className={cn(
                  'h-10 px-5 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B] focus-visible:ring-offset-2',
                  active
                    ? 'bg-[#01163B] border-[#01163B] text-white shadow-md shadow-[#01163B]/20'
                    : 'bg-white border-zinc-200 text-zinc-600 hover:border-[#01163B]/40 hover:text-[#01163B]'
                )}
              >
                {tab}
              </button>
            );
          })}
        </div>
      )}

      {/* Featured Leadership Row */}
      {leadershipMembers.length > 0 && (
        <div className="space-y-4">
          {regularMembers.length > 0 && activeDepartment === 'All' && (
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Leadership
            </p>
          )}
          <div
            className={cn(
              'grid grid-cols-1 auto-rows-fr gap-7',
              leadershipMembers.length === 1
                ? 'max-w-2xl mx-auto'
                : 'lg:grid-cols-2'
            )}
          >
            {leadershipMembers.map((member, idx) => (
              <Reveal
                key={member.id}
                className="h-full"
                delay={Math.min(idx * 0.06, 0.18)}
              >
                <TeamCard member={member} featured />
              </Reveal>
            ))}
          </div>
        </div>
      )}

      {/* Standard 1/2/3/4-Column Team Grid */}
      {regularMembers.length > 0 && (
        <div className="space-y-4">
          {leadershipMembers.length > 0 && activeDepartment === 'All' && (
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Engineering, Design &amp; Growth
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-fr gap-6">
            {regularMembers.map((member, idx) => (
              <Reveal
                key={member.id}
                className="h-full"
                delay={Math.min((idx % 4) * 0.05, 0.2)}
              >
                <TeamCard member={member} />
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

