import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  initializeApp: vi.fn(() => ({ name: 'app-mock' })),
  getAuth: vi.fn(() => ({ name: 'auth-mock' })),
  getFirestore: vi.fn(() => ({ name: 'firestore-mock' })),
  getAnalytics: vi.fn(),
  isSupported: vi.fn(() => Promise.resolve(true)),
  onAuthStateChanged: vi.fn(),
}));

vi.mock('firebase/app', () => ({ initializeApp: mocks.initializeApp }));
vi.mock('firebase/analytics', () => ({
  getAnalytics: mocks.getAnalytics,
  isSupported: mocks.isSupported,
}));
vi.mock('firebase/auth', () => ({
  getAuth: mocks.getAuth,
  onAuthStateChanged: mocks.onAuthStateChanged,
  browserLocalPersistence: {},
  browserSessionPersistence: {},
  createUserWithEmailAndPassword: vi.fn(),
  sendEmailVerification: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  setPersistence: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  updateProfile: vi.fn(),
}));
vi.mock('firebase/firestore', () => ({ getFirestore: mocks.getFirestore }));

const KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
  'VITE_FIREBASE_MEASUREMENT_ID',
];

const stubEnv = (value: string) => KEYS.forEach(key => vi.stubEnv(key, value));

const NOT_CONFIGURED =
  'Authentication is not configured. Set the VITE_FIREBASE_* environment variables (see .env.example).';

describe('firebase module without configuration', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    stubEnv('');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('does not throw or initialize Firebase on import', async () => {
    const mod = await import('./firebase');

    expect(mod.isFirebaseConfigured).toBe(false);
    expect(mocks.initializeApp).not.toHaveBeenCalled();
    expect(mocks.getAuth).not.toHaveBeenCalled();
    expect(mocks.isSupported).not.toHaveBeenCalled();
  });

  it('getFirebaseAuth throws FirebaseNotConfiguredError without initializing', async () => {
    const { getFirebaseAuth, getFirebaseFirestore, FirebaseNotConfiguredError } = await import(
      './firebase'
    );

    expect(() => getFirebaseAuth()).toThrow(FirebaseNotConfiguredError);
    expect(() => getFirebaseFirestore()).toThrow(FirebaseNotConfiguredError);
    expect(mocks.initializeApp).not.toHaveBeenCalled();
    expect(mocks.getAuth).not.toHaveBeenCalled();
  });

  it('useAuth is ready and unauthenticated without a listener', async () => {
    const { useAuth, waitForAuthReady } = await import('@/composables/useAuth/useAuth');
    const { isReady, isAuthenticated, user } = useAuth();

    await expect(waitForAuthReady()).resolves.toBeUndefined();
    expect(isReady.value).toBe(true);
    expect(isAuthenticated.value).toBe(false);
    expect(user.value).toBeNull();
    expect(mocks.onAuthStateChanged).not.toHaveBeenCalled();
  });

  it('service functions reject with the not-configured message', async () => {
    const auth = await import('@/services/auth/auth');
    const calls = [
      () => auth.signUp('a@b.com', 'secret1', 'A', 'B'),
      () => auth.signIn('a@b.com', 'secret1', true),
      () => auth.signOut(),
      () => auth.sendPasswordReset('a@b.com'),
    ];

    for (const call of calls) {
      const error = await call().then(
        () => null,
        (e: unknown) => e
      );
      expect(auth.getErrorMessage(error)).toBe(NOT_CONFIGURED);
    }
  });

  it('importing the router does not throw', async () => {
    await expect(import('@/router')).resolves.toBeDefined();
  });
});

describe('firebase module with configuration', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    stubEnv('value');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('initializes lazily and only once, and starts analytics', async () => {
    const { getFirebaseAuth, getFirebaseFirestore, isFirebaseConfigured } = await import(
      './firebase'
    );

    expect(isFirebaseConfigured).toBe(true);
    expect(mocks.initializeApp).not.toHaveBeenCalled();

    const first = getFirebaseAuth();
    const second = getFirebaseAuth();
    const firestore = getFirebaseFirestore();
    expect(getFirebaseFirestore()).toBe(firestore);
    await Promise.resolve();

    expect(first).toBe(second);
    expect(mocks.initializeApp).toHaveBeenCalledTimes(1);
    expect(mocks.getAuth).toHaveBeenCalledTimes(1);
    expect(mocks.getFirestore).toHaveBeenCalledTimes(1);
    expect(mocks.isSupported).toHaveBeenCalledTimes(1);
  });
});
