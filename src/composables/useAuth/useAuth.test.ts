import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  callback: null as null | ((user: unknown) => void),
  onAuthStateChanged: vi.fn(),
}));

vi.mock('@/services/firebase/firebase', () => ({
  getFirebaseAuth: () => ({ name: 'auth-mock' }),
  isFirebaseConfigured: true,
}));
vi.mock('firebase/auth', () => ({ onAuthStateChanged: state.onAuthStateChanged }));

const loadComposable = () => import('./useAuth');

describe('useAuth', () => {
  beforeEach(() => {
    vi.resetModules();
    state.callback = null;
    state.onAuthStateChanged.mockReset();
    state.onAuthStateChanged.mockImplementation((_auth, cb) => {
      state.callback = cb;
      return () => undefined;
    });
  });

  it('starts unauthenticated and not ready, subscribing only once', async () => {
    const { useAuth } = await loadComposable();

    const first = useAuth();
    useAuth();

    expect(first.user.value).toBeNull();
    expect(first.isAuthenticated.value).toBe(false);
    expect(first.isReady.value).toBe(false);
    expect(state.onAuthStateChanged).toHaveBeenCalledTimes(1);
  });

  it('becomes ready and resumes waiting callers after the first callback', async () => {
    const { useAuth, waitForAuthReady } = await loadComposable();
    const { isReady, waitForReady } = useAuth();

    let resolved = false;
    const waiting = waitForAuthReady().then(() => {
      resolved = true;
    });
    await Promise.resolve();
    expect(resolved).toBe(false);

    state.callback?.(null);
    await waiting;

    expect(resolved).toBe(true);
    expect(isReady.value).toBe(true);
    await expect(waitForReady()).resolves.toBeUndefined();
  });

  it('tracks user sign-in and sign-out', async () => {
    const { useAuth } = await loadComposable();
    const { user, isAuthenticated } = useAuth();

    const firebaseUser = { uid: 'u1', email: 'a@b.com', displayName: null };
    state.callback?.(firebaseUser);
    expect(isAuthenticated.value).toBe(true);
    expect(user.value).toEqual(firebaseUser);

    state.callback?.(null);
    expect(isAuthenticated.value).toBe(false);
    expect(user.value).toBeNull();
  });
});
