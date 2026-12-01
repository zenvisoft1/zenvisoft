import React from 'react';
import type { Metadata } from 'next';
import { LoginForm } from '@/components/dashboard/LoginForm';

export const metadata: Metadata = {
  title: 'Admin Console | Zenvisoft',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const params = await searchParams;
  const rawFrom = typeof params.from === 'string' ? params.from.trim() : '';
  const from =
    (rawFrom === '/dashboard' ||
      rawFrom.startsWith('/dashboard/') ||
      rawFrom.startsWith('/dashboard?')) &&
    !rawFrom.startsWith('//') &&
    !rawFrom.includes('\\')
      ? rawFrom
      : '/dashboard';

  return (
    <div className="min-h-screen bg-[#020817] text-slate-100 flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Subtle Ambient Brand Glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-blue-600/15 blur-[140px] rounded-full" />
      <div className="relative z-10 w-full flex justify-center">
        <LoginForm from={from} />
      </div>
    </div>
  );
}
