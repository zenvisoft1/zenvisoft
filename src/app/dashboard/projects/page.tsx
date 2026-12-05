import React from 'react';
import type { Metadata } from 'next';
import { Plus } from 'lucide-react';
import { getProjects } from '@/app/actions/projects';
import { PageHeader } from '@/components/dashboard';
import { ProjectsList } from '@/components/dashboard/projects/ProjectsList';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Projects & Work',
};

export default async function DashboardProjectsPage() {
  await requireAdmin();
  const projects = await getProjects();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects & Work"
        description="Manage published case studies, metrics, deliverables, and portfolio items."
        action={{
          label: 'Add Project',
          href: '/dashboard/projects/new',
          icon: Plus,
        }}
      />

      <ProjectsList projects={projects} />
    </div>
  );
}
