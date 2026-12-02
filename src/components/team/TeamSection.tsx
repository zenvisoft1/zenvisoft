import React from 'react';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { getVisibleTeam } from '@/lib/data/team';
import { TeamFilterGrid } from './TeamFilterGrid';

export interface TeamSectionProps {
  showFilter?: boolean;
  headingAs?: 'h1' | 'h2';
}

export async function TeamSection({
  showFilter = true,
  headingAs = 'h2',
}: TeamSectionProps = {}) {
  const members = await getVisibleTeam();

  if (members.length === 0) {
    return null;
  }

  const HeadingTag = headingAs;

  return (
    <section className="py-20 sm:py-24 bg-white relative">
      <Container>
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto gap-4 mb-14">
          <Badge
            variant="outline"
            className="w-fit border-[#01163B] text-[#01163B]"
          >
            Our Team
          </Badge>

          <HeadingTag className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            Meet the team behind Zenvisoft
          </HeadingTag>

          <p className="text-base sm:text-lg text-zinc-600 font-normal leading-relaxed max-w-2xl">
            Senior engineers, product designers, and technical leaders who own architecture and delivery from first commit to global scale.
          </p>
        </div>

        <TeamFilterGrid members={members} showFilter={showFilter} />
      </Container>
    </section>
  );
}

