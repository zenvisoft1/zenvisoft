import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/dashboard';
import { TeamMemberForm } from '@/components/dashboard/team/TeamMemberForm';
import { requireAdmin } from '@/lib/auth';
import { getAllTeamForAdmin } from '@/lib/data/team';

export const metadata: Metadata = {
  title: 'Add Team Member',
};

export default async function NewTeamMemberPage() {
  await requireAdmin();
  const existing = await getAllTeamForAdmin();
  const highestOrder = existing.reduce(
    (max, item) => (item.order > max ? item.order : max),
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/team"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Team Members</span>
        </Link>

        <PageHeader
          title="Add Team Member"
          description="Create a new team member profile with a photo or themed initials avatar."
        />
      </div>

      <TeamMemberForm mode="create" defaultOrder={highestOrder + 1} />
    </div>
  );
}

