import React from 'react';
import { PublicSiteShell } from '@/components/layout/PublicSiteShell';

export default function TeamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PublicSiteShell>{children}</PublicSiteShell>;
}

