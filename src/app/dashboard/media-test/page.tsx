/**
 * TEMPORARY TEST PAGE — MUST BE DELETED BEFORE PRODUCTION DEPLOYMENT.
 * Intentionally excluded from SidebarNav. Protected by requireAdmin().
 */

import React from 'react';
import type { Metadata } from 'next';
import { PageHeader } from '@/components/dashboard';
import { requireAdmin } from '@/lib/auth';
import { MediaTestPlayground } from './MediaTestPlayground';

export const metadata: Metadata = {
  title: 'Media Upload Test (Temporary)',
};

export default async function MediaTestPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Media Upload Test"
        description="Temporary verification harness for ImageUploader, ImageListUploader, /api/upload, and deleteMedia(). Delete this route before production."
      />
      <MediaTestPlayground />
    </div>
  );
}

