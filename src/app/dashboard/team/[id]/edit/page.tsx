import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/dashboard';
import { TeamMemberForm } from '@/components/dashboard/team/TeamMemberForm';
import { requireAdmin } from '@/lib/auth';
import { getTeamMemberById } from '@/lib/data/team';

export const metadata: Metadata = {
  title: 'Edit Team Member',
};

export default async function EditTeamMemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const member = await getTeamMemberById(id);

  if (!member) {
    notFound();
  }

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
          title={`Edit ${member.fullName}`}
          description="Update profile photo, role details, social links, and public visibility."
        />
      </div>

      <TeamMemberForm mode="edit" initialData={member} />
    </div>
  );
}

