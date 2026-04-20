import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { adminAuth, adminDb } from '@/lib/firebase/admin';
import { haversine } from '@/lib/geo';
import type { Location } from '@/types';

const DUPLICATE_RADIUS_METERS = 50;
const DUPLICATE_WINDOW_MS = 2 * 60 * 60 * 1000;
const SPAM_WINDOW_MS = 60 * 60 * 1000;
const SPAM_LIMIT = 5;

async function getUid(req: Request): Promise<string | null> {
  const header = req.headers.get('authorization');
  if (!header?.startsWith('Bearer ')) return null;
  try {
    const decoded = await adminAuth.verifyIdToken(header.slice(7));
    return decoded.uid;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const uid = await getUid(req);
    if (!uid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = (await req.json()) as {
      description: string;
      location: Location;
      imageUrl: string;
    };

    if (!body.description || !body.location || !body.imageUrl) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const userSnap = await adminDb.collection('users').doc(uid).get();
    const userEmail = userSnap.data()?.email ?? '';

    const spamSince = new Date(Date.now() - SPAM_WINDOW_MS);
    const recentSnap = await adminDb
      .collection('complaints')
      .where('userId', '==', uid)
      .get();

    let recentCount = 0;
    for (const doc of recentSnap.docs) {
      const data = doc.data();
      if (data.createdAt && typeof data.createdAt.toDate === 'function' && data.createdAt.toDate() >= spamSince) {
        recentCount++;
      }
    }

    if (recentCount >= SPAM_LIMIT) {
      return NextResponse.json(
        { error: 'Rate limit: max 5 complaints per hour' },
        { status: 429 }
      );
    }

    const dupSince = new Date(Date.now() - DUPLICATE_WINDOW_MS);
    const nearby = await adminDb
      .collection('complaints')
      .where('createdAt', '>=', dupSince)
      .get();

    const duplicate = nearby.docs.find((d) => {
      const data = d.data();
      if (data.isSpam) return false;
      return haversine(data.location as Location, body.location) <= DUPLICATE_RADIUS_METERS;
    });

    if (duplicate) {
      await duplicate.ref.update({
        reportCount: FieldValue.increment(1),
        reporters: FieldValue.arrayUnion(uid),
        updatedAt: FieldValue.serverTimestamp(),
      });
      return NextResponse.json({ duplicate: true, id: duplicate.id });
    }

    const docRef = await adminDb.collection('complaints').add({
      userId: uid,
      userEmail,
      description: body.description,
      imageUrl: body.imageUrl,
      location: body.location,
      status: 'pending',
      reportCount: 1,
      reporters: [uid],
      flagged: false,
      isSpam: false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ id: docRef.id });
  } catch (err) {
    console.error('[POST /api/complaints]', err);
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
