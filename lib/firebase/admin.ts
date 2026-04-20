import { getApps, initializeApp, cert, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function initAdmin(): App {
  if (getApps().length) return getApps()[0]!;

  const raw = process.env.FIREBASE_ADMIN_KEY;
  if (!raw) {
    throw new Error('FIREBASE_ADMIN_KEY env var is missing');
  }

  const serviceAccount = JSON.parse(
    raw.trim().startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8')
  );

  return initializeApp({ credential: cert(serviceAccount) });
}

const app = initAdmin();

export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
