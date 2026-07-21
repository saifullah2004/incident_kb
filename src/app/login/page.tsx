'use client';

import { useActionState, useState } from 'react';
import { loginAction } from 'src/app/actions/auth';
import { Mail, Lock, Eye, EyeOff, ShieldAlert, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main 
      className="flex min-h-screen items-center justify-center bg-slate-900 bg-cover bg-center bg-no-repeat px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden"
      style={{ backgroundImage: "url('/login-bg.png')" }}
    >
      {/* Soft overlay for high legibility */}
      <div className="absolute inset-0 bg-slate-950/30 backdrop-blur-[1px] pointer-events-none" />

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="flex flex-col items-center text-center">
          <div className="bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-lg mb-3">
            <img src="/logo.png" alt="Inotech Solution Incident Report" className="h-20 sm:h-24 w-auto max-w-full object-contain" />
          </div>
          <p className="text-sm font-semibold text-slate-100 drop-shadow-md">
            Internal Knowledge Base & Incident Management
          </p>
        </div>

        <div className="bg-white/95 border border-white/40 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
          <form action={formAction} className="space-y-6">
            {state?.error && (
              <div className="flex items-center gap-3 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                <ShieldAlert className="h-5 w-5 shrink-0 text-red-500" />
                <p className="font-medium">{state.error}</p>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-5 w-5" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="name@company.com"
                  className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm shadow-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-5 w-5" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="block w-full pl-11 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm shadow-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isPending}
                className="group relative w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none shadow-md hover:shadow-lg cursor-pointer"
              >
                {isPending ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Signing in...
                  </span>
                ) : (
                  'Sign In'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
