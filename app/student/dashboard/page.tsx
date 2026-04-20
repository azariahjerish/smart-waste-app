'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/client';
import { AuthGuard } from '@/components/AuthGuard';
import { useAuth } from '@/hooks/useAuth';
import type { Complaint } from '@/types';

function StudentDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'complaints'),
      where('userId', '==', user.uid)
    );
    return onSnapshot(q, (snap) => {
      const docs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Complaint, 'id'>) }));
      docs.sort((a, b) => {
        const valA = (a.createdAt as any)?.toMillis?.() ?? Date.now();
        const valB = (b.createdAt as any)?.toMillis?.() ?? Date.now();
        return valB - valA;
      });
      setComplaints(docs);
    });
  }, [user]);

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col pb-10">
      <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
           <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center">
             <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m-9 4h4m-2-2v4" /></svg>
           </div>
           <div>
             <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">My Reports</h1>
             <p className="text-xs text-zinc-500 dark:text-zinc-400">Track and manage your facility incidents</p>
           </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Link
            href="/student/new-complaint"
            className="flex-1 sm:flex-none flex justify-center items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors whitespace-nowrap"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            New Incident
          </Link>
          <button
            onClick={() => signOut(auth)}
            className="flex-1 sm:flex-none justify-center rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors whitespace-nowrap shadow-sm"
          >
            Sign out
          </button>
        </div>
      </header>
      
      <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 pt-8">

      {complaints.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center enterprise-panel">
          <div className="w-12 h-12 mb-4 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
            <svg className="w-6 h-6 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">No incidents reported</h3>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400 max-w-xs">You haven't logged any facility issues yet. Tap New Incident to get started.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {complaints.map((c) => (
            <li key={c.id} className="group enterprise-panel overflow-hidden flex flex-col transition-all hover:shadow-md">
              <div className="p-4 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
                <span
                  className={`rounded-md px-2 py-1 text-xs font-semibold tracking-wide flex items-center gap-1.5 ${
                    c.status === 'resolved'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400'
                      : c.status === 'in_progress'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-400'
                        : 'bg-zinc-200 text-zinc-800 dark:bg-zinc-500/10 dark:text-zinc-400'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    c.status === 'resolved' ? 'bg-emerald-500' : c.status === 'in_progress' ? 'bg-amber-500' : 'bg-zinc-500'
                  }`}></span>
                  {c.status === 'resolved' ? 'Resolved' : c.status === 'in_progress' ? 'In Progress' : 'Pending'}
                </span>
                <span className="text-xs text-zinc-500 font-medium">#{c.id.slice(0, 6)}</span>
              </div>
              <div className="p-4 flex flex-col flex-1">
                <p className="text-sm text-zinc-800 dark:text-zinc-200 mb-4 line-clamp-3 leading-relaxed flex-1">{c.description}</p>
              {c.imageUrl && (
                <div className="relative aspect-video w-full overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.imageUrl}
                    alt="incident"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  {c.reportCount > 1 && (
                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur text-white text-xs font-medium px-2 py-1 rounded-md flex items-center gap-1 border border-white/10">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                      {c.reportCount} matching reports
                    </div>
                  )}
                </div>
              )}
              
              </div>
            </li>
          ))}
        </ul>
      )}
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <AuthGuard role="student">
      <StudentDashboard />
    </AuthGuard>
  );
}
