'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/client';
import type { Role } from '@/types';

interface AuthState {
  user: User | null;
  role: Role | null;
  loading: boolean;
}

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({
    user: null,
    role: null,
    loading: true,
  });

  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setState({ user: null, role: null, loading: false });
        return;
      }

      const snap = await getDoc(doc(db, 'users', user.uid));
      const role = (snap.data()?.role ?? 'student') as Role;
      setState({ user, role, loading: false });
    });
  }, []);

  return state;
}
