import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.FIREBASE_API_KEY,
  authDomain: import.meta.env.FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.FIREBASE_APP_ID,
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
    super(
      'Firebase is not configured. Set FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID, FIREBASE_STORAGE_BUCKET, FIREBASE_MESSAGING_SENDER_ID, and FIREBASE_APP_ID.'
    );
    this.name = 'FirebaseNotConfiguredError';
  }
}

let auth: Auth | undefined;
let firestore: Firestore | undefined;
let app: FirebaseApp | undefined;

const getFirebaseApp = (): FirebaseApp => {
  if (!isFirebaseConfigured) {
    throw new FirebaseNotConfiguredError();
  }

  if (!app) {
    app = initializeApp(firebaseConfig);
  }

  return app;
};

export const getFirebaseAuth = (): Auth => (auth ??= getAuth(getFirebaseApp()));

export const getFirebaseFirestore = (): Firestore => (firestore ??= getFirestore(getFirebaseApp()));
