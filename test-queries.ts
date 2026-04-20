import { readFileSync } from 'fs';
const envFile = readFileSync('.env.local', 'utf-8');
for (const line of envFile.split('\n')) {
  const [k, ...v] = line.split('=');
  if (k && v.length > 0) {
    process.env[k.trim()] = v.join('=').trim().replace(/^"/, '').replace(/"$/, '');
  }
}
import { adminDb } from './lib/firebase/admin';

async function test() {
  try {
    const dupSince = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const nearby = await adminDb.collection('complaints').where('createdAt', '>=', dupSince).get();
    console.log('SUCCESS: nearby queries. Found:', nearby.docs.length);

    console.log('TRYING USER QUERY...');
    const recentSnap = await adminDb.collection('complaints').where('userId', '==', 'testuser_123').get();
    console.log('SUCCESS: recent queries. Found:', recentSnap.docs.length);

  } catch(e: any) {
    console.error('ERROR:', e.message);
  }
}
test();
