'use client';

import React, { useActionState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { loginAdminAction, type AuthActionResult } from '@/app/actions/auth';

const INITIAL_AUTH: AuthActionResult = { success: false, message: '' };

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    INITIAL_AUTH
  );

  useEffect(() => {
    if (state.message && !state.success) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-3xl p-8 shadow-xl">
        <div className="flex flex-col items-center text-center gap-2 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#01163B] text-white flex items-center justify-center mb-2">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-[#01163B]">
            Zenvi<span className="text-blue-600">soft</span> Admin
          </h1>
          <p className="text-xs text-zinc-500">
            Sign in with your admin credentials from <code>.env.local</code>
          </p>
        </div>

        <form action={formAction} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-email"
              className="text-xs font-semibold text-zinc-700"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              defaultValue="admin@zenvisoft.com"
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="admin-password"
              className="text-xs font-semibold text-zinc-700"
            >
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              required
              placeholder="Enter admin password"
              className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-900 focus:outline-none focus:border-[#01163B] focus:ring-2 focus:ring-[#01163B]/20"
            />
          </div>

          {state.message && !state.success && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
              {state.message}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full h-12 rounded-full bg-gradient-to-r from-[#01163B] via-[#092b6d] to-[#01163B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-50 transition-all cursor-pointer shadow-md shadow-[#01163B]/20"
          >
            {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isPending ? 'Signing in...' : 'Sign in to Dashboard'}</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-zinc-100 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-[#01163B]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Zenvisoft website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
