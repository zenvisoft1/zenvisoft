'use client';

import React, { useActionState, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Loader2, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { loginAction, type LoginActionState } from '@/app/actions/auth';

const INITIAL_STATE: LoginActionState = {
  success: false,
  message: '',
};

export function LoginForm({ from = '/dashboard' }: { from?: string }) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE
  );
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (state.message && !state.success) {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-800/80 bg-[#040d21]/95 backdrop-blur-xl p-8 shadow-2xl shadow-black/50">
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center gap-2 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1d4ed8] to-[#2563eb] text-white flex items-center justify-center shadow-lg shadow-blue-600/25 mb-1">
          <Shield className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="text-2xl font-black tracking-tight text-white">
          Zenvi<span className="text-blue-400">soft</span>
        </div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-widest bg-blue-500/10 text-blue-300 border border-blue-500/20">
          Admin Console
        </span>
      </div>

      <form action={formAction} className="flex flex-col gap-5" noValidate>
        <input type="hidden" name="from" value={from} />

        {/* Email Field */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="login-email"
            className="text-xs font-semibold text-slate-300"
          >
            Email Address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="admin@zenvisoft.com"
            className="h-12 w-full rounded-xl border border-slate-800 bg-[#071430] px-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25 transition-colors"
          />
        </div>

        {/* Password Field with Show/Hide Toggle */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="login-password"
            className="text-xs font-semibold text-slate-300"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              placeholder="Enter your password"
              className="h-12 w-full rounded-xl border border-slate-800 bg-[#071430] pl-4 pr-11 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25 transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Generic Error Banner */}
        {state.message && !state.success && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-300"
          >
            {state.message}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isPending}
          className="mt-1 h-12 w-full rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 hover:from-blue-600 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#040d21]"
        >
          {isPending && (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          )}
          <span>{isPending ? 'Signing in...' : 'Sign in to Console'}</span>
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-800/80 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md px-1 py-0.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Return to public website</span>
        </Link>
      </div>
    </div>
  );
}

