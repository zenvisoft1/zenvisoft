import React from 'react';
import type { Metadata } from 'next';
import { PageHeader } from '@/components/dashboard';
import { SettingsForm } from '@/components/dashboard/settings/SettingsForm';
import { requireAdmin } from '@/lib/auth';
import {
  getEnvironmentStatus,
  getSiteSettings,
} from '@/lib/data/settings';

export const metadata: Metadata = {
  title: 'Site Settings',
};

export default async function DashboardSettingsPage() {
  await requireAdmin();

  const [settings, envStatus] = await Promise.all([
    getSiteSettings(),
    getEnvironmentStatus(),
  ]);

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '') ||
    'https://zenvisoft.com';

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="Site Settings"
        description="Update your company details, contact info and SEO. Changes appear on the public website."
      />
      <SettingsForm
        initialData={settings}
        envStatus={envStatus}
        siteUrl={siteUrl}
      />
    </div>
  );
}
