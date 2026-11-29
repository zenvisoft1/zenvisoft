import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { saveProjectAction } from '@/app/actions/admin';
import { AdminEntityForm } from '@/components/admin/AdminActionForms';

export default function AddProjectPage() {
  return (
    <div className="max-w-2xl flex flex-col gap-6">
      <div>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-[#01163B] mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Projects</span>
        </Link>
        <h1 className="text-2xl font-extrabold text-zinc-900">Add New Project</h1>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl p-6">
        <AdminEntityForm
          action={saveProjectAction}
          submitLabel="Create Project"
          redirectTo="/admin/projects"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-title" className="text-xs font-semibold text-zinc-700">
                Project Title *
              </label>
              <input
                id="p-title"
                name="title"
                type="text"
                required
                placeholder="e.g. AI-Powered Mobile App"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-category" className="text-xs font-semibold text-zinc-700">
                Category
              </label>
              <select
                id="p-category"
                name="category"
                defaultValue="SaaS"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              >
                <option value="SaaS">SaaS</option>
                <option value="Web App">Web App</option>
                <option value="Mobile App">Mobile App</option>
                <option value="AI / ML">AI / ML</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-image" className="text-xs font-semibold text-zinc-700">
                Thumbnail Image URL *
              </label>
              <input
                id="p-image"
                name="imageUrl"
                type="url"
                required
                placeholder="https://images.unsplash.com/..."
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-live" className="text-xs font-semibold text-zinc-700">
                Live / Case Study URL (Optional)
              </label>
              <input
                id="p-live"
                name="liveUrl"
                type="text"
                placeholder="https://..."
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-tags" className="text-xs font-semibold text-zinc-700">
                Tags (comma-separated)
              </label>
              <input
                id="p-tags"
                name="tags"
                type="text"
                placeholder="Fintech, Mobile App, AI Engine"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="p-order" className="text-xs font-semibold text-zinc-700">
                Display Order
              </label>
              <input
                id="p-order"
                name="order"
                type="number"
                defaultValue={1}
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="p-desc" className="text-xs font-semibold text-zinc-700">
              Description (Problem &rarr; Solution &rarr; Result) *
            </label>
            <textarea
              id="p-desc"
              name="description"
              rows={4}
              required
              placeholder="Problem: ... Solution: ... Result: ..."
              className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
            />
          </div>
        </AdminEntityForm>
      </div>
    </div>
  );
}
