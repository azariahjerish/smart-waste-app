'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import type { Role } from '@/types';

export function AuthGuard({
  role,
  children,
}: {
  role?: Role;
  children: ReactNode;
}) {
  const router = useRouter();
  const { user, role: currentRole, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (role && currentRole !== role) {
      router.replace(currentRole === 'admin' ? '/admin/dashboard' : '/student/dashboard');
    }
  }, [user, currentRole, loading, role, router]);

  if (loading || !user || (role && currentRole !== role)) {
    return <div className="p-8 text-center">Loading…</div>;
  }

  return <>{children}</>;
}
