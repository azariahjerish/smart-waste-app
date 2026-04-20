'use client';

import { useEffect, useMemo, useState } from 'react';
import { signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/client';
import { AuthGuard } from '@/components/AuthGuard';
import type { Complaint, ComplaintStatus } from '@/types';

type Filter = 'all' | ComplaintStatus;

function AdminDashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    const q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snap) => {
      setComplaints(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Complaint, 'id'>) }))
      );
    });
  }, []);

  const visible = useMemo(
    () => complaints.filter((c) => filter === 'all' || c.status === filter),
    [complaints, filter]
  );

  async function setStatus(id: string, status: ComplaintStatus) {
    await updateDoc(doc(db, 'complaints', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  }

  async function markSpam(id: string) {
    await updateDoc(doc(db, 'complaints', id), {
      isSpam: true,
      updatedAt: serverTimestamp(),
    });
  }

  async function remove(id: string) {
    if (confirm('Delete this complaint?')) {
      await deleteDoc(doc(db, 'complaints', id));
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col pb-10">
      <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
           <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center">
             <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" /></svg>
           </div>
           <div>
             <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">Admin Operations</h1>
             <p className="text-xs text-zinc-500 dark:text-zinc-400">Review, manage, and process campus waste reports</p>
           </div>
        </div>
        <button
          onClick={() => signOut(auth)}
          className="w-full sm:w-auto justify-center rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors whitespace-nowrap shadow-sm"
        >
          Sign out
        </button>
      </header>

      <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 pt-8">
        <div className="mb-6 flex flex-row overflow-x-auto gap-2 p-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg w-full sm:w-fit custom-scrollbar shadow-sm">
          {(['all', 'pending', 'in_progress', 'resolved'] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium tracking-wide capitalize transition-all whitespace-nowrap ${
                filter === f 
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm border border-zinc-200 dark:border-zinc-700' 
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 border border-transparent'
              }`}
            >
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center enterprise-panel">
          <div className="w-12 h-12 mb-4 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
            <svg className="w-6 h-6 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">All caught up!</h3>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">There are no reports matching this filter.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {visible.map((c) => (
            <li key={c.id} className="group enterprise-panel flex flex-col overflow-hidden hover:shadow-md transition-shadow">
              
              {c.imageUrl ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.imageUrl}
                    alt="complaint"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-2 left-2 right-2 flex justify-between items-end">
                     <span className="text-white/90 text-[10px] font-medium tracking-wide bg-black/40 backdrop-blur-md px-1.5 py-0.5 rounded flex items-center gap-1">
                       <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                       {c.location?.lat.toFixed(4)}, {c.location?.lng.toFixed(4)}
                     </span>
                     {c.isSpam && (
                        <span className="rounded bg-red-600/90 backdrop-blur-md px-1.5 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                          Spam
                        </span>
                     )}
                  </div>
                </div>
              ) : (
                <div className="relative h-2 w-full bg-zinc-200 dark:bg-zinc-800"></div>
              )}

              <div className="p-4 flex flex-col flex-grow">
                <div className="flex flex-col gap-1 mb-3">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider truncate" title={c.userEmail}>{c.userEmail}</span>
                  {c.reportCount > 1 && (
                    <span className="inline-flex w-fit items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-1.5 py-0.5 rounded border border-amber-200 dark:border-amber-800">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                      {c.reportCount} Duplicate Reports
                    </span>
                  )}
                </div>

                <p className="text-sm text-zinc-800 dark:text-zinc-200 flex-grow leading-relaxed mb-4 line-clamp-3">{c.description}</p>
                
                <div className="mt-auto pt-3 border-t border-zinc-100 dark:border-zinc-800/50 flex flex-col gap-2">
                  <div className="relative">
                     <select
                        value={c.status}
                        onChange={(e) => setStatus(c.id, e.target.value as ComplaintStatus)}
                        className={`w-full appearance-none rounded-md border py-1.5 pl-2.5 pr-8 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 outline-none transition-all cursor-pointer ${
                          c.status === 'resolved' 
                           ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-800/50' 
                           : c.status === 'in_progress'
                           ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-800/50'
                           : 'bg-zinc-50 text-zinc-700 border-zinc-200 dark:bg-zinc-800/50 dark:text-zinc-300 dark:border-zinc-700' 
                        }`}
                      >
                        <option value="pending">Pending Review</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                      </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => markSpam(c.id)}
                      hidden={c.isSpam}
                      className="flex justify-center items-center gap-1.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                      Flag Spam
                    </button>
                    <button
                      onClick={() => remove(c.id)}
                      className={`flex justify-center items-center gap-1.5 rounded-md border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/20 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors ${c.isSpam ? 'col-span-2' : ''}`}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(16, 185, 129, 0.2);
          border-radius: 20px;
        }
      `}} />
    </main>
  );
}

export default function Page() {
  return (
    <AuthGuard role="admin">
      <AdminDashboard />
    </AuthGuard>
  );
}
