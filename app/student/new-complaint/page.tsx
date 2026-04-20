'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import imageCompression from 'browser-image-compression';
import { auth } from '@/lib/firebase/client';
import { AuthGuard } from '@/components/AuthGuard';
import type { Location } from '@/types';

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function NewComplaintForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<Location | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function captureLocation() {
    setStatus('Getting location…');
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) =>
        navigator.geolocation.getCurrentPosition(res, rej, {
          enableHighAccuracy: true,
          timeout: 10000,
        })
      );
      setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      setStatus('Location captured.');
    } catch {
      setStatus('Location denied. Enable it in browser settings.');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file || !location) {
      setStatus('Need image and location.');
      return;
    }
    const user = auth.currentUser;
    if (!user) {
      setStatus('Not signed in.');
      return;
    }

    setBusy(true);
    setStatus('Processing image…');
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.2,
        maxWidthOrHeight: 800,
        initialQuality: 0.7,
      });
      const imageUrl = await blobToDataUrl(compressed);

      setStatus('Submitting…');
      const token = await user.getIdToken();
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ description, location, imageUrl }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Submit failed');

      setStatus(data.duplicate ? 'Merged with existing nearby report.' : 'Submitted!');
      router.replace('/student/dashboard');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col pb-10">
      <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 py-4 flex items-center gap-4 sticky top-0 z-20 shadow-sm">
        <button onClick={() => router.back()} className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-50 transition-colors p-1">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
        </button>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-tight">Log Incident</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">Capture and report a new facility issue</p>
        </div>
      </header>
      
      <div className="mx-auto max-w-2xl w-full px-4 sm:px-6 pt-8">
        <div className="enterprise-panel px-6 sm:px-10 py-8 flex flex-col gap-6">

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Image Evidence <span className="text-red-500">*</span></span>
              <div className="group relative rounded-md border-2 border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-900/50 p-8 flex flex-col items-center justify-center text-center hover:border-emerald-500 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10 transition-all cursor-pointer">
                <svg className="w-8 h-8 text-zinc-400 mb-2 group-hover:scale-110 transition-transform group-hover:text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">{file ? file.name : "Tap to capture or upload"}</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">JPEG, PNG up to 10MB</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  required
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Incident Details <span className="text-red-500">*</span></span>
              <textarea
                className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all placeholder:text-zinc-400 resize-none min-h-[100px]"
                placeholder="Describe the waste issue, severity, and any context you can provide..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </label>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Geolocation Tags <span className="text-red-500">*</span></span>
              <button
                type="button"
                onClick={captureLocation}
                className={`flex items-center justify-center gap-2 rounded-md border p-3 text-sm font-medium transition-all ${
                  location 
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' 
                    : 'border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600'
                }`}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                {location
                  ? `Coordinates recorded: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
                  : 'Capture precise GPS location'}
              </button>
            </div>

            {status && (
              <div className={`rounded-md p-3 text-sm text-center font-medium ${
                status.includes('failed') || status.includes('denied') || status.includes('Need image')
                  ? 'bg-red-50 text-red-600 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800'
              }`}>
                {status}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="mt-2 w-full rounded-md bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:opacity-50"
            >
              {busy ? 'Processing Data...' : 'Submit Incident'}
            </button>
            
          </form>
        </div>
      </div>
    </main>
  );
}

export default function Page() {
  return (
    <AuthGuard role="student">
      <NewComplaintForm />
    </AuthGuard>
  );
}
