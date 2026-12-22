import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth, type Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

export class FirebaseNotConfiguredError extends Error {
  readonly code = 'app/firebase-not-configured';

  constructor() {
    super('Firebase is not configured. Set the VITE_FIREBASE_* environment variables.');
    this.name = 'FirebaseNotConfiguredError';
  }
}

const startAnalytics = (firebaseApp: FirebaseApp): void => {
  if (!firebaseConfig.measurementId) {
    return;
  }

  isSupported()
    .then(supported => {
      if (supported) {
        getAnalytics(firebaseApp);
      }
    })
    .catch(() => {});
};

let auth: Auth | undefined;

export const getFirebaseAuth = (): Auth => {
  if (!isFirebaseConfigured) {
    throw new FirebaseNotConfiguredError();
  }

  if (!auth) {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    startAnalytics(app);
  }

  return auth;
};
