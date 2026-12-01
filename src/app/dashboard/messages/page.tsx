import React from 'react';
import type { Metadata } from 'next';
import { Mail } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/dashboard';
import { requireAdmin } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Messages',
};

export default async function DashboardMessagesPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        description="Review and respond to incoming client inquiries submitted through the website."
      />
      <EmptyState title="Messages" description="Coming soon" icon={Mail} />
    </div>
  );
}

