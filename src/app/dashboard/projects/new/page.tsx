import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getProjects } from '@/app/actions/projects';
import { PageHeader } from '@/components/dashboard';
import { ProjectForm } from '@/components/dashboard/projects/ProjectForm';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Add Project',
};

export default async function NewProjectPage() {
  await requireAdmin();
  const existingProjects = await getProjects();

  const highestOrder = existingProjects.reduce(
    (max, item) => (item.order > max ? item.order : max),
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Projects &amp; Work</span>
        </Link>

        <PageHeader
          title="Add Case Study"
          description="Create a new project case study with metrics, architecture breakdown, media, and client testimonial."
        />
      </div>

      <ProjectForm mode="create" defaultOrder={highestOrder + 1} />
    </div>
  );
}

