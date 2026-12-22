import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  createUserWithEmailAndPassword: vi.fn(),
  updateProfile: vi.fn(),
  sendEmailVerification: vi.fn(),
  setPersistence: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
  signOut: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  calls: [] as string[],
  currentUser: null as unknown,
}));

vi.mock('@/firebase', () => ({
  getFirebaseAuth: () => ({ name: 'auth-mock', currentUser: mocks.currentUser }),
}));

vi.mock('firebase/auth', () => {
  class GoogleAuthProvider {
    providerId = 'google.com';
  }
  class FacebookAuthProvider {
    providerId = 'facebook.com';
  }

  return {
    browserLocalPersistence: { type: 'LOCAL' },
    browserSessionPersistence: { type: 'SESSION' },
    GoogleAuthProvider,
    FacebookAuthProvider,
    createUserWithEmailAndPassword: mocks.createUserWithEmailAndPassword,
    updateProfile: mocks.updateProfile,
    sendEmailVerification: mocks.sendEmailVerification,
    setPersistence: mocks.setPersistence,
    signInWithEmailAndPassword: mocks.signInWithEmailAndPassword,
    signInWithPopup: mocks.signInWithPopup,
    signOut: mocks.signOut,
    sendPasswordResetEmail: mocks.sendPasswordResetEmail,
  };
});

import {
  getAuthErrorKey,
  getErrorMessage,
  mapAuthError,
  mapAuthErrorKey,
  resendVerificationEmail,
  sendPasswordReset,
  signIn,
  signInWithFacebook,
  signInWithGoogle,
  signOut,
  signUp,
} from '@/services/auth';

const auth = { name: 'auth-mock', currentUser: null };

describe('auth service', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.calls.length = 0;
    mocks.currentUser = null;
  });

  it('resendVerificationEmail sends to the given user', async () => {
    const user = { uid: 'u1' };
    mocks.currentUser = { uid: 'other' };

    await resendVerificationEmail(user as never);

    expect(mocks.sendEmailVerification).toHaveBeenCalledWith(user);
  });

  it('resendVerificationEmail falls back to the current user', async () => {
    const current = { uid: 'current' };
    mocks.currentUser = current;

    await resendVerificationEmail();

    expect(mocks.sendEmailVerification).toHaveBeenCalledWith(current);
  });

  it('resendVerificationEmail rejects with a mappable error when there is no user', async () => {
    const error = await resendVerificationEmail().catch((e: unknown) => e);

    expect(mocks.sendEmailVerification).not.toHaveBeenCalled();
    expect(getErrorMessage(error)).toBe(
      'You need to be signed in to do this. Please sign in and try again.'
    );
  });

  it('resendVerificationEmail propagates too-many-requests', async () => {
    mocks.sendEmailVerification.mockRejectedValue({ code: 'auth/too-many-requests' });

    const error = await resendVerificationEmail({ uid: 'u' } as never).catch((e: unknown) => e);

    expect(getErrorMessage(error)).toBe('Too many attempts. Please try again later.');
  });

  it('signUp creates the user, sets displayName and sends a verification email', async () => {
    const user = { uid: 'u1' };
    mocks.createUserWithEmailAndPassword.mockResolvedValue({ user });

    const result = await signUp('a@b.com', 'secret1', 'Ash', 'Ketchum');

    expect(mocks.createUserWithEmailAndPassword).toHaveBeenCalledWith(auth, 'a@b.com', 'secret1');
    expect(mocks.updateProfile).toHaveBeenCalledWith(user, { displayName: 'Ash Ketchum' });
    expect(mocks.sendEmailVerification).toHaveBeenCalledWith(user);
    expect(result).toEqual({ user, profileUpdated: true, verificationEmailSent: true });
  });

  it('signUp reports a failed profile update without throwing', async () => {
    const user = { uid: 'u1' };
    mocks.createUserWithEmailAndPassword.mockResolvedValue({ user });
    mocks.updateProfile.mockRejectedValue(new Error('boom'));

    await expect(signUp('a@b.com', 'secret1', 'A', 'B')).resolves.toEqual({
      user,
      profileUpdated: false,
      verificationEmailSent: true,
    });
    expect(mocks.sendEmailVerification).toHaveBeenCalledWith(user);
  });

  it('signUp reports a failed verification email without throwing', async () => {
    const user = { uid: 'u1' };
    mocks.createUserWithEmailAndPassword.mockResolvedValue({ user });
    mocks.updateProfile.mockResolvedValue(undefined);
    mocks.sendEmailVerification.mockRejectedValue(new Error('boom'));

    await expect(signUp('a@b.com', 'secret1', 'A', 'B')).resolves.toEqual({
      user,
      profileUpdated: true,
      verificationEmailSent: false,
    });
  });

  it('signUp propagates Firebase errors', async () => {
    mocks.createUserWithEmailAndPassword.mockRejectedValue({ code: 'auth/email-already-in-use' });

    await expect(signUp('a@b.com', 'secret1', 'A', 'B')).rejects.toEqual({
      code: 'auth/email-already-in-use',
    });
    expect(mocks.sendEmailVerification).not.toHaveBeenCalled();
  });

  it('signIn with remember me uses local persistence before signing in', async () => {
    mocks.setPersistence.mockImplementation(async () => {
      mocks.calls.push('persistence');
    });
    mocks.signInWithEmailAndPassword.mockImplementation(async () => {
      mocks.calls.push('signIn');
      return { user: {} };
    });

    await signIn('a@b.com', 'secret1', true);

    expect(mocks.setPersistence).toHaveBeenCalledWith(auth, { type: 'LOCAL' });
    expect(mocks.signInWithEmailAndPassword).toHaveBeenCalledWith(auth, 'a@b.com', 'secret1');
    expect(mocks.calls).toEqual(['persistence', 'signIn']);
  });

  it('signIn without remember me uses session persistence', async () => {
    mocks.signInWithEmailAndPassword.mockResolvedValue({ user: {} });

    await signIn('a@b.com', 'secret1', false);

    expect(mocks.setPersistence).toHaveBeenCalledWith(auth, { type: 'SESSION' });
  });

  it('signInWithGoogle opens a popup with the Google provider', async () => {
    await signInWithGoogle();

    const [calledAuth, provider] = mocks.signInWithPopup.mock.calls[0];
    expect(calledAuth).toEqual(auth);
    expect(provider.providerId).toBe('google.com');
  });

  it('signInWithFacebook opens a popup with the Facebook provider', async () => {
    await signInWithFacebook();

    const [calledAuth, provider] = mocks.signInWithPopup.mock.calls[0];
    expect(calledAuth).toEqual(auth);
    expect(provider.providerId).toBe('facebook.com');
  });

  it('signOut calls Firebase signOut', async () => {
    await signOut();

    expect(mocks.signOut).toHaveBeenCalledWith(auth);
  });

  it('sendPasswordReset calls sendPasswordResetEmail', async () => {
    await sendPasswordReset('a@b.com');

    expect(mocks.sendPasswordResetEmail).toHaveBeenCalledWith(auth, 'a@b.com');
  });

  describe('mapAuthError', () => {
    it.each([
      'auth/invalid-email',
      'auth/user-disabled',
      'auth/user-not-found',
      'auth/wrong-password',
      'auth/invalid-credential',
      'auth/email-already-in-use',
      'auth/weak-password',
      'auth/too-many-requests',
      'auth/popup-closed-by-user',
      'auth/account-exists-with-different-credential',
      'auth/network-request-failed',
    ])('maps %s to a readable message', code => {
      const message = mapAuthError(code);

      expect(message).not.toContain('auth/');
      expect(message).not.toBe(mapAuthError('auth/unknown-code'));
    });

    it('returns a generic fallback for unknown or missing codes', () => {
      expect(mapAuthError('auth/something-new')).toBe('Something went wrong. Please try again.');
      expect(mapAuthError(undefined)).toBe('Something went wrong. Please try again.');
    });

    it('maps codes to translation keys without translating them', () => {
      expect(mapAuthErrorKey('auth/wrong-password')).toBe('authErrors.invalidCredentials');
      expect(mapAuthErrorKey('app/firebase-not-configured')).toBe('authErrors.notConfigured');
      expect(mapAuthErrorKey('auth/something-new')).toBe('authErrors.generic');
      expect(mapAuthErrorKey(null)).toBe('authErrors.generic');
      expect(getAuthErrorKey({ code: 'auth/email-already-in-use' })).toBe('authErrors.emailInUse');
      expect(getAuthErrorKey(new Error('boom'))).toBe('authErrors.generic');
      expect(getAuthErrorKey(undefined)).toBe('authErrors.generic');
    });

    it('getErrorMessage reads the code from an error object', () => {
      expect(getErrorMessage({ code: 'auth/wrong-password' })).toBe(
        mapAuthError('auth/wrong-password')
      );
      expect(getErrorMessage(null)).toBe(mapAuthError(undefined));
      expect(getErrorMessage(new Error('boom'))).toBe(mapAuthError(undefined));
    });
  });
});
