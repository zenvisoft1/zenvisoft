import React from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { deleteTeamMemberAction } from '@/app/actions/admin';
import {
  DeleteItemButton,
  SeedDatabaseButton,
} from '@/components/admin/AdminActionForms';
import { getAdminTeamMembers } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export default async function AdminTeamMembersPage() {
  const members = await getAdminTeamMembers();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-zinc-900">
            Team Members ({members.length})
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Manage leadership, engineers, and designers featured on the site.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {members.length === 0 && <SeedDatabaseButton />}
          <Link
            href="/admin/team-members/add"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#01163B] text-white text-xs font-semibold hover:bg-[#092b6d] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Member</span>
          </Link>
        </div>
      </div>

      {members.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center text-sm text-zinc-500">
          No team members in MongoDB yet. Click &ldquo;Seed Default Website Data&rdquo; or &ldquo;Add Member&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {members.map((member) => (
            <div
              key={member.id}
              className="bg-white border border-zinc-200/80 rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={member.imageUrl}
                  alt={member.name}
                  className="w-16 h-16 rounded-2xl object-cover bg-zinc-100 shrink-0"
                />
                <div>
                  <h2 className="text-base font-bold text-zinc-900">
                    {member.name}
                  </h2>
                  <p className="text-xs font-semibold text-[#01163B]">
                    {member.role}
                  </p>
                  {member.credential && (
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {member.credential}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end pt-3 border-t border-zinc-100">
                <DeleteItemButton
                  id={member.id}
                  action={deleteTeamMemberAction}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
