'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

export default function Home() {
  const router = useRouter();
  const { user, role, loading } = useAuth();

  useEffect(() => {
    if (loading || !user) return;
    router.replace(role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
  }, [user, role, loading, router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
         <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
            <p className="text-emerald-800 dark:text-emerald-200 font-medium animate-pulse">Loading workspace...</p>
         </div>
      </main>
    );
  }

  if (user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
         <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
            <p className="text-emerald-800 dark:text-emerald-200 font-medium">Redirecting to your dashboard...</p>
         </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col">
      <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2 overflow-hidden">
        <div className="flex items-center gap-2 shrink overflow-hidden">
          <div className="shrink-0 w-8 h-8 bg-emerald-600 rounded flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m-9 4h4m-2-2v4" /></svg>
          </div>
          <span className="font-semibold text-base sm:text-lg tracking-tight truncate">
            SmartWaste <span className="hidden sm:inline">Enterprise</span>
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <Link
            href="/login"
            className="text-xs sm:text-sm font-medium hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-2 whitespace-nowrap"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-md bg-emerald-600 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap"
          >
            Go to App
          </Link>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-3xl mx-auto w-full">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 mb-6 leading-tight">
          Enterprise Waste Management <br className="hidden md:block"/> & Incident Tracking
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-10 leading-relaxed">
          A centralized command center for reporting, assigning, and resolving waste compliance issues across multiple campus facilities in real-time.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl text-left">
          <div className="enterprise-panel p-6 flex flex-col gap-2">
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
               <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
               Student Portal
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Secure portal for students and faculty to log facility incidents with geofencing and image telemetry.</p>
          </div>
          <div className="enterprise-panel p-6 flex flex-col gap-2">
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
               <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
               Admin Operations
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">Command dashboard for tracking resolution SLAs, processing geodata, and isolating spam reports.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
