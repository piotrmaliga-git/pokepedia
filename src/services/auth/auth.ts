import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
  type UserCredential,
} from 'firebase/auth';

import { getFirebaseAuth } from '@/services/firebase/firebase';
import i18n from '@/common/translations/i18n';
import type { SignUpResult } from '@/common/types/auth';

export const NOT_CONFIGURED_MESSAGE =
  'Authentication is not configured. Set FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID, FIREBASE_STORAGE_BUCKET, FIREBASE_MESSAGING_SENDER_ID, and FIREBASE_APP_ID (see .env.example).';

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
  'auth/account-exists-with-different-credential': 'differentCredential',
  'auth/network-request-failed': 'network',
  'auth/requires-recent-login': 'recentLogin',
  'auth/invalid-verification-code': 'invalidCode',
  'auth/code-expired': 'expiredCode',
  'auth/session-expired': 'expiredCode',
  'auth/invalid-multi-factor-session': 'expiredCode',
  'auth/captcha-check-failed': 'captcha',
  'auth/invalid-app-credential': 'captcha',
  'auth/quota-exceeded': 'tooManyRequests',
  'auth/missing-verification-code': 'invalidCode',
  'app/mfa-invalid-phone': 'invalidPhone',
  'app/mfa-email-unverified': 'emailUnverified',
  'app/mfa-consent-required': 'consentRequired',
  'app/mfa-unsupported-factor': 'unsupportedFactor',
  'app/mfa-code-required': 'invalidCode',
  'app/mfa-context-changed': 'mfaContextChanged',
};

export const mapAuthErrorKey = (code?: string | null): string =>
  `authErrors.${(code && ERROR_KEYS[code]) || 'generic'}`;

export const getAuthErrorKey = (error: unknown): string =>
  mapAuthErrorKey((error as { code?: string } | null)?.code);

export const mapAuthError = (code?: string | null): string => i18n.global.t(mapAuthErrorKey(code));

export const getErrorMessage = (error: unknown): string => i18n.global.t(getAuthErrorKey(error));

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

export const signOut = async (): Promise<void> => firebaseSignOut(getFirebaseAuth());

export const sendPasswordReset = async (email: string): Promise<void> =>
  sendPasswordResetEmail(getFirebaseAuth(), email);
