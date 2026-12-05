import { initializeApp, getApps, getApp } from 'firebase/app';
import * as f from 'firebase/firestore';
import * as s from 'firebase/storage';
import * as au from 'firebase/auth';

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const app = getApps().length ? getApp() : initializeApp(config);
export const db = f.getFirestore(app);
export const storage = s.getStorage(app);
export const auth = au.getAuth(app);
export { f, s, au };

// Analytics only in the browser and only where supported.
if (typeof window !== 'undefined' && config.measurementId) {
  import('firebase/analytics').then(({ getAnalytics, isSupported }) =>
    isSupported().then(ok => ok && getAnalytics(app)),
  );
}
