import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  initializeApp: vi.fn(() => ({ name: 'app-mock' })),
  getAuth: vi.fn(() => ({ name: 'auth-mock' })),
  getFirestore: vi.fn(() => ({ name: 'firestore-mock' })),
  onAuthStateChanged: vi.fn(),
}));

vi.mock('firebase/app', () => ({ initializeApp: mocks.initializeApp }));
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

const FIREBASE_KEYS = [
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_STORAGE_BUCKET',
  'FIREBASE_MESSAGING_SENDER_ID',
  'FIREBASE_APP_ID',
] as const;

const REQUIRED_FIREBASE_KEYS = [
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_APP_ID',
] as const;

const LEGACY_FIREBASE_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

const stubEnv = (value: string, overrides: Record<string, string> = {}) => {
  [...FIREBASE_KEYS, ...LEGACY_FIREBASE_KEYS].forEach(key =>
    vi.stubEnv(key, overrides[key] ?? value)
  );
};

const NOT_CONFIGURED =
  'Authentication is not configured. Set FIREBASE_API_KEY, FIREBASE_AUTH_DOMAIN, FIREBASE_PROJECT_ID, FIREBASE_STORAGE_BUCKET, FIREBASE_MESSAGING_SENDER_ID, and FIREBASE_APP_ID (see .env.example).';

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

  it.each(REQUIRED_FIREBASE_KEYS)(
    'does not initialize when required variable %s is missing',
    async missingKey => {
      vi.resetModules();
      vi.clearAllMocks();
      stubEnv('configured', { [missingKey]: '' });

      const {
        getFirebaseAuth,
        getFirebaseFirestore,
        FirebaseNotConfiguredError,
        isFirebaseConfigured,
      } = await import('./firebase');
      const auth = await import('@/services/auth/auth');

      expect(isFirebaseConfigured).toBe(false);
      expect(() => getFirebaseAuth()).toThrow(FirebaseNotConfiguredError);
      expect(() => getFirebaseFirestore()).toThrow(FirebaseNotConfiguredError);
      const error = await auth.signIn('a@b.com', 'secret1', true).then(
        () => null,
        (e: unknown) => e
      );
      expect(auth.getErrorMessage(error)).toBe(NOT_CONFIGURED);
      expect(mocks.initializeApp).not.toHaveBeenCalled();
      expect(mocks.getAuth).not.toHaveBeenCalled();
      expect(mocks.getFirestore).not.toHaveBeenCalled();
    }
  );

  it('does not accept the former VITE_FIREBASE names', async () => {
    stubEnv('', Object.fromEntries(LEGACY_FIREBASE_KEYS.map(key => [key, 'legacy-value'])));

    const { getFirebaseAuth, isFirebaseConfigured } = await import('./firebase');

    expect(isFirebaseConfigured).toBe(false);
    expect(() => getFirebaseAuth()).toThrow();
    expect(mocks.initializeApp).not.toHaveBeenCalled();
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

  it('initializes lazily and only once', async () => {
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
    expect(mocks.initializeApp).toHaveBeenCalledWith({
      apiKey: 'value',
      authDomain: 'value',
      projectId: 'value',
      storageBucket: 'value',
      messagingSenderId: 'value',
      appId: 'value',
    });
    expect(mocks.getAuth).toHaveBeenCalledTimes(1);
    expect(mocks.getFirestore).toHaveBeenCalledTimes(1);
  });
});
