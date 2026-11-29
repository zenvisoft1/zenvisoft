import React from 'react';
import {
  deleteTestimonialAction,
  saveTestimonialAction,
} from '@/app/actions/admin';
import {
  AdminEntityForm,
  DeleteItemButton,
  SeedDatabaseButton,
} from '@/components/admin/AdminActionForms';
import { getAdminTestimonials } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const testimonials = await getAdminTestimonials();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Testimonials & Database Seed
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Add client testimonials or seed initial website content into MongoDB.
          </p>
        </div>
        <SeedDatabaseButton />
      </div>

      {/* Add Testimonial Form */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 max-w-2xl">
        <h2 className="text-base font-bold text-zinc-900 mb-4">
          Add Client Testimonial
        </h2>
        <AdminEntityForm
          action={saveTestimonialAction}
          submitLabel="Add Testimonial"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="t-author" className="text-xs font-semibold text-zinc-700">
                Client Name *
              </label>
              <input
                id="t-author"
                name="author"
                type="text"
                required
                placeholder="e.g. Jordan Blake"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="t-role" className="text-xs font-semibold text-zinc-700">
                Role & Company *
              </label>
              <input
                id="t-role"
                name="role"
                type="text"
                required
                placeholder="e.g. Product Lead, CloudOps"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="t-avatar" className="text-xs font-semibold text-zinc-700">
                Avatar URL *
              </label>
              <input
                id="t-avatar"
                name="avatarUrl"
                type="url"
                required
                placeholder="https://..."
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="t-rating" className="text-xs font-semibold text-zinc-700">
                Star Rating (1-5)
              </label>
              <input
                id="t-rating"
                name="rating"
                type="number"
                min={1}
                max={5}
                defaultValue={5}
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="t-quote" className="text-xs font-semibold text-zinc-700">
              Client Quote *
            </label>
            <textarea
              id="t-quote"
              name="quote"
              rows={3}
              required
              placeholder="Outcome-focused testimonial..."
              className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
            />
          </div>
        </AdminEntityForm>
      </div>

      {/* Existing Testimonials */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {testimonials.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-zinc-200/80 rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <p className="text-xs text-zinc-600 leading-relaxed">
              &ldquo;{item.quote}&rdquo;
            </p>
            <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
              <div className="flex items-center gap-3">
                <img
                  src={item.avatarUrl}
                  alt={item.author}
                  className="w-9 h-9 rounded-full object-cover bg-zinc-100"
                />
                <div>
                  <p className="text-xs font-bold text-zinc-900">
                    {item.author}
                  </p>
                  <p className="text-[11px] text-zinc-500">{item.role}</p>
                </div>
              </div>
              <DeleteItemButton
                id={item.id}
                action={deleteTestimonialAction}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
