import React from 'react';
import type { Metadata } from 'next';
import { DashboardShell } from '@/components/dashboard';
import { requireAdmin } from '@/lib/auth';
import {
  countNewQuotations,
  countUnreadMessages,
} from '@/lib/data/inbox';

export const metadata: Metadata = {
  title: {
    template: '%s | Zenvisoft Console',
    default: 'Console | Zenvisoft',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();
  const [quotationsBadge, messagesBadge] = await Promise.all([
    countNewQuotations(),
    countUnreadMessages(),
  ]);

  return (
    <DashboardShell
      admin={admin}
      badges={{
        quotations: quotationsBadge,
        messages: messagesBadge,
      }}
    >
      {children}
    </DashboardShell>
  );
}
