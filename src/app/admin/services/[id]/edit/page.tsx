import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { saveServiceAction } from '@/app/actions/admin';
import { AdminEntityForm } from '@/components/admin/AdminActionForms';
import { getAdminServiceById } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = await getAdminServiceById(id);

  if (!service) {
    notFound();
  }

  return (
    <div className="max-w-2xl flex flex-col gap-6">
      <div>
        <Link
          href="/admin/services"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-[#01163B] mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Services</span>
        </Link>
        <h1 className="text-2xl font-extrabold text-zinc-900">Edit Service</h1>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl p-6">
        <AdminEntityForm
          action={saveServiceAction}
          submitLabel="Update Service"
          redirectTo="/admin/services"
          resetOnSuccess={false}
        >
          <input type="hidden" name="id" value={service.id} />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="s-title" className="text-xs font-semibold text-zinc-700">
              Service Title *
            </label>
            <input
              id="s-title"
              name="title"
              type="text"
              required
              defaultValue={service.title}
              className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="s-image" className="text-xs font-semibold text-zinc-700">
                Image URL *
              </label>
              <input
                id="s-image"
                name="imageUrl"
                type="url"
                required
                defaultValue={service.imageUrl}
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="s-order" className="text-xs font-semibold text-zinc-700">
                Display Order
              </label>
              <input
                id="s-order"
                name="order"
                type="number"
                defaultValue={service.order}
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="s-techs" className="text-xs font-semibold text-zinc-700">
              Technologies (comma-separated)
            </label>
            <input
              id="s-techs"
              name="techs"
              type="text"
              defaultValue={service.techs.join(', ')}
              className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="s-desc" className="text-xs font-semibold text-zinc-700">
              Description *
            </label>
            <textarea
              id="s-desc"
              name="description"
              rows={4}
              required
              defaultValue={service.description}
              className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
            />
          </div>
        </AdminEntityForm>
      </div>
    </div>
  );
}
