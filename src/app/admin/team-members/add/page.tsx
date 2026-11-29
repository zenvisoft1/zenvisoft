import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { saveTeamMemberAction } from '@/app/actions/admin';
import { AdminEntityForm } from '@/components/admin/AdminActionForms';

export default function AddTeamMemberPage() {
  return (
    <div className="max-w-2xl flex flex-col gap-6">
      <div>
        <Link
          href="/admin/team-members"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-[#01163B] mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Team Members</span>
        </Link>
        <h1 className="text-2xl font-extrabold text-zinc-900">
          Add Team Member
        </h1>
      </div>

      <div className="bg-white border border-zinc-200 rounded-2xl p-6">
        <AdminEntityForm
          action={saveTeamMemberAction}
          submitLabel="Add Member"
          redirectTo="/admin/team-members"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="tm-name" className="text-xs font-semibold text-zinc-700">
                Full Name *
              </label>
              <input
                id="tm-name"
                name="name"
                type="text"
                required
                placeholder="e.g. Shipon Ahmed"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="tm-role" className="text-xs font-semibold text-zinc-700">
                Role / Title *
              </label>
              <input
                id="tm-role"
                name="role"
                type="text"
                required
                placeholder="e.g. Founder & Principal Engineer"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="tm-cred" className="text-xs font-semibold text-zinc-700">
              One-line Credential
            </label>
            <input
              id="tm-cred"
              name="credential"
              type="text"
              placeholder="e.g. 8+ yrs distributed SaaS & Next.js architecture"
              className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="tm-image" className="text-xs font-semibold text-zinc-700">
                Portrait Photo URL *
              </label>
              <input
                id="tm-image"
                name="imageUrl"
                type="url"
                required
                placeholder="https://..."
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="tm-order" className="text-xs font-semibold text-zinc-700">
                Display Order
              </label>
              <input
                id="tm-order"
                name="order"
                type="number"
                defaultValue={1}
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="tm-linkedin" className="text-xs font-semibold text-zinc-700">
                LinkedIn URL
              </label>
              <input
                id="tm-linkedin"
                name="linkedinUrl"
                type="text"
                placeholder="https://linkedin.com/in/..."
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="tm-facebook" className="text-xs font-semibold text-zinc-700">
                Facebook URL
              </label>
              <input
                id="tm-facebook"
                name="facebookUrl"
                type="text"
                placeholder="https://facebook.com/..."
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="tm-email" className="text-xs font-semibold text-zinc-700">
                Email
              </label>
              <input
                id="tm-email"
                name="email"
                type="email"
                placeholder="member@zenvisoft.com"
                className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
          </div>
        </AdminEntityForm>
      </div>
    </div>
  );
}
