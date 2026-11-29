import React from 'react';
import { redirect } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { isAdminAuthenticated } from '@/lib/admin-auth';

export const metadata = {
  title: 'Admin Dashboard | Zenvisoft',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect('/login');
  }

  return (
    <div
      data-lenis-prevent
      className="min-h-screen bg-zinc-50 text-zinc-900 flex flex-col lg:flex-row"
    >
      <AdminSidebar />
      <main className="flex-1 p-6 sm:p-8 lg:p-10 max-w-6xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
