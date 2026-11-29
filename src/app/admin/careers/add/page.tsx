import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { saveCareerAction } from '@/app/actions/admin';
import { AdminEntityForm } from '@/components/admin/AdminActionForms';

export default function AddCareerPage() {
  return (
    <div className="max-w-2xl flex flex-col gap-6">
      <div>
        <Link
          href="/admin/careers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-[#01163B] mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Careers</span>
        </Link>
        <h1 className="text-2xl font-extrabold text-zinc-900">Post Open Role</h1>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl p-6">
        <AdminEntityForm
          action={saveCareerAction}
          submitLabel="Publish Role"
          redirectTo="/admin/careers"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="c-title" className="text-xs font-semibold text-zinc-700">
                Role Title *
              </label>
              <input
                id="c-title"
                name="title"
                type="text"
                required
                placeholder="e.g. Senior Full-Stack Engineer"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="c-dept" className="text-xs font-semibold text-zinc-700">
                Department *
              </label>
              <input
                id="c-dept"
                name="department"
                type="text"
                required
                placeholder="e.g. Engineering"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="c-loc" className="text-xs font-semibold text-zinc-700">
                Location *
              </label>
              <input
                id="c-loc"
                name="location"
                type="text"
                required
                defaultValue="Remote (Worldwide)"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="c-type" className="text-xs font-semibold text-zinc-700">
                Employment Type
              </label>
              <select
                id="c-type"
                name="type"
                defaultValue="Full-time"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              >
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="c-tags" className="text-xs font-semibold text-zinc-700">
              Skills / Tags (comma-separated)
            </label>
            <input
              id="c-tags"
              name="tags"
              type="text"
              placeholder="Next.js, Node.js, TypeScript, PostgreSQL"
              className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="c-desc" className="text-xs font-semibold text-zinc-700">
              Role Summary
            </label>
            <textarea
              id="c-desc"
              name="description"
              rows={4}
              placeholder="Brief overview of responsibilities..."
              className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
            />
          </div>
        </AdminEntityForm>
      </div>
    </div>
  );
}
