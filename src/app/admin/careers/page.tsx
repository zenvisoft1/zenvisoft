import React from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { deleteCareerAction } from '@/app/actions/admin';
import {
  DeleteItemButton,
  SeedDatabaseButton,
} from '@/components/admin/AdminActionForms';
import { getAdminCareers } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminCareersPage() {
  const careers = await getAdminCareers();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Open Careers ({careers.length})
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Manage open job postings shown on the Zenvisoft careers section.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {careers.length === 0 && <SeedDatabaseButton />}
          <Link
            href="/admin/careers/add"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#01163B] text-white text-xs font-semibold hover:bg-[#092b6d] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Post Job</span>
          </Link>
        </div>
      </div>

      {careers.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center text-sm text-zinc-500">
          No open roles in MongoDB yet. Click &ldquo;Seed Default Website Data&rdquo; or &ldquo;Post Job&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {careers.map((job) => (
            <div
              key={job.id}
              className="bg-white border border-zinc-200/80 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#01163B] bg-[#01163B]/10 px-2.5 py-0.5 rounded-full">
                    {job.department}
                  </span>
                  <span className="text-xs text-zinc-400">{job.type}</span>
                </div>
                <h2 className="text-base font-bold text-zinc-900 mt-2">
                  {job.title}
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">{job.location}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
                <div className="flex flex-wrap gap-1">
                  {job.tags.map((t) => (
                    <span
                      key={t}
                      className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <DeleteItemButton id={job.id} action={deleteCareerAction} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
