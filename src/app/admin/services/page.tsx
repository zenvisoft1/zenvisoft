import React from 'react';
import Link from 'next/link';
import { Pencil, Plus } from 'lucide-react';
import { deleteServiceAction } from '@/app/actions/admin';
import {
  DeleteItemButton,
  SeedDatabaseButton,
} from '@/components/admin/AdminActionForms';
import { getAdminServices } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
  const services = await getAdminServices();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Services ({services.length})
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Add, edit, or remove services displayed on the public site.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {services.length === 0 && <SeedDatabaseButton />}
          <Link
            href="/admin/services/add"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#01163B] text-white text-xs font-semibold hover:bg-[#092b6d] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service</span>
          </Link>
        </div>
      </div>

      {services.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center text-sm text-zinc-500">
          No services in MongoDB yet. Click &ldquo;Seed Default Website Data&rdquo; or &ldquo;Add Service&rdquo; to populate.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-white border border-zinc-200/80 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={service.imageUrl}
                  alt={service.title}
                  className="w-16 h-16 rounded-xl object-cover bg-zinc-100 shrink-0"
                />
                <div>
                  <h2 className="text-base font-bold text-zinc-900">
                    {service.title}
                  </h2>
                  <p className="text-xs text-zinc-500 line-clamp-2 max-w-xl mt-0.5">
                    {service.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {service.techs.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/admin/services/${service.id}/edit`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </Link>
                <DeleteItemButton id={service.id} action={deleteServiceAction} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
