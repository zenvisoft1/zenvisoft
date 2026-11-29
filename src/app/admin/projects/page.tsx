import React from 'react';
import Link from 'next/link';
import { Pencil, Plus } from 'lucide-react';
import { deleteProjectAction } from '@/app/actions/admin';
import {
  DeleteItemButton,
  SeedDatabaseButton,
} from '@/components/admin/AdminActionForms';
import { getAdminProjects } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const projects = await getAdminProjects();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Case Studies ({projects.length})
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Manage case studies displayed on the landing page and case studies directory.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {projects.length === 0 && <SeedDatabaseButton />}
          <Link
            href="/admin/projects/add"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#01163B] text-white text-xs font-semibold hover:bg-[#092b6d] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Case Study</span>
          </Link>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center text-sm text-zinc-500">
          No case studies in MongoDB yet. Click &ldquo;Seed Default Website Data&rdquo; or &ldquo;Add Case Study&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-white border border-zinc-200/80 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-3">
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  className="w-full h-44 rounded-xl object-cover bg-zinc-100"
                />
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#01163B] bg-[#01163B]/10 px-2.5 py-0.5 rounded-full">
                    {project.category}
                  </span>
                  <h2 className="text-base font-bold text-zinc-900 mt-2">
                    {project.title}
                  </h2>
                  <p className="text-xs text-zinc-500 line-clamp-3 mt-1">
                    {project.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
                <div className="flex flex-wrap gap-1">
                  {project.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/projects/${project.id}/edit`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </Link>
                  <DeleteItemButton id={project.id} action={deleteProjectAction} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
