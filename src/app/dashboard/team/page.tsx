import React from 'react';
import type { Metadata } from 'next';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/dashboard';
import { TeamMembersList } from '@/components/dashboard/team/TeamMembersList';
import { requireAdmin } from '@/lib/auth';
import { getAllTeamForAdmin } from '@/lib/data/team';

export const metadata: Metadata = {
  title: 'Team Members',
};

export default async function DashboardTeamPage() {
  await requireAdmin();
  const members = await getAllTeamForAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team Members"
        description="Manage your team profiles, photos and display order."
        action={{
          label: 'Add Member',
          href: '/dashboard/team/new',
          icon: Plus,
        }}
      />

      <TeamMembersList members={members} />
    </div>
  );
}
