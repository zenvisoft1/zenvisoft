import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/dashboard';
import { ProjectForm } from '@/components/dashboard/projects/ProjectForm';
import { requireAdmin } from '@/lib/auth';
import { getProjectByIdForAdmin } from '@/lib/data/projects';

export const metadata: Metadata = {
  title: 'Edit Project',
};

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const project = await getProjectByIdForAdmin(id);
  if (!project) {
    notFound();
  }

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
          title={`Edit Case Study — ${project.title}`}
          description="Update project narrative, impact metrics, gallery screenshots, and publish status."
        />
      </div>

      <ProjectForm mode="edit" initialData={project} />
    </div>
  );
}

