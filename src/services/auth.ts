import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  FacebookAuthProvider,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
  type UserCredential,
} from 'firebase/auth';

import { getFirebaseAuth } from '@/firebase';
import i18n from '@/i18n';

export const NOT_CONFIGURED_MESSAGE =
  'Authentication is not configured. Set the VITE_FIREBASE_* environment variables (see .env.example).';

const ERROR_KEYS: Record<string, string> = {
  'app/firebase-not-configured': 'notConfigured',
  'app/no-user': 'noUser',
  'auth/invalid-email': 'invalidEmail',
  'auth/user-disabled': 'userDisabled',
  'auth/user-not-found': 'userNotFound',
  'auth/wrong-password': 'invalidCredentials',
  'auth/invalid-credential': 'invalidCredentials',
  'auth/email-already-in-use': 'emailInUse',
  'auth/weak-password': 'weakPassword',
  'auth/too-many-requests': 'tooManyRequests',
  'auth/popup-closed-by-user': 'popupClosed',
  'auth/account-exists-with-different-credential': 'differentCredential',
  'auth/network-request-failed': 'network',
};

export const mapAuthErrorKey = (code?: string | null): string =>
  `authErrors.${(code && ERROR_KEYS[code]) || 'generic'}`;

export const getAuthErrorKey = (error: unknown): string =>
  mapAuthErrorKey((error as { code?: string } | null)?.code);

export const mapAuthError = (code?: string | null): string => i18n.global.t(mapAuthErrorKey(code));

export const getErrorMessage = (error: unknown): string => i18n.global.t(getAuthErrorKey(error));

export interface SignUpResult {
  user: User;
  profileUpdated: boolean;
  verificationEmailSent: boolean;
}

export const signUp = async (
  email: string,
  password: string,
  firstName: string,
  lastName: string
): Promise<SignUpResult> => {
  const credential = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);

  let profileUpdated = true;
  try {
    await updateProfile(credential.user, { displayName: `${firstName} ${lastName}`.trim() });
  } catch {
    profileUpdated = false;
  }

  let verificationEmailSent = true;
  try {
    await sendEmailVerification(credential.user);
  } catch {
    verificationEmailSent = false;
  }

  return { user: credential.user, profileUpdated, verificationEmailSent };
};

export const resendVerificationEmail = async (user?: User): Promise<void> => {
  const target = user ?? getFirebaseAuth().currentUser;
  if (!target) {
    throw Object.assign(new Error('No signed-in user.'), { code: 'app/no-user' });
  }
  await sendEmailVerification(target);
};

export const signIn = async (
  email: string,
  password: string,
  remember: boolean
): Promise<UserCredential> => {
  const auth = getFirebaseAuth();
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);

  return signInWithEmailAndPassword(auth, email, password);
};

export const signInWithGoogle = async (): Promise<UserCredential> =>
  signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());

export const signInWithFacebook = async (): Promise<UserCredential> =>
  signInWithPopup(getFirebaseAuth(), new FacebookAuthProvider());

export const signOut = async (): Promise<void> => firebaseSignOut(getFirebaseAuth());

export const sendPasswordReset = async (email: string): Promise<void> =>
  sendPasswordResetEmail(getFirebaseAuth(), email);
