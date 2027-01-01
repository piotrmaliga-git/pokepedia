import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  auth: { currentUser: null as unknown },
  reload: vi.fn(),
  sendVerification: vi.fn(),
  getSession: vi.fn(),
  enroll: vi.fn(),
  verify: vi.fn(),
  render: vi.fn(),
  clear: vi.fn(),
  credential: vi.fn(),
  assertion: vi.fn(),
  resolver: { hints: [] as unknown[], session: {}, resolveSignIn: vi.fn() },
  factors: [] as unknown[],
  verifierOptions: {} as Record<string, () => void>,
  verifierContainer: null as HTMLElement | null,
}));

vi.mock('@/services/firebase/firebase', () => ({ getFirebaseAuth: () => mocks.auth }));
vi.mock('firebase/auth', () => ({
  reload: mocks.reload,
  sendEmailVerification: mocks.sendVerification,
  multiFactor: () => ({
    enrolledFactors: mocks.factors,
    getSession: mocks.getSession,
    enroll: mocks.enroll,
  }),
  getMultiFactorResolver: () => mocks.resolver,
  RecaptchaVerifier: class {
    constructor(_auth: unknown, _container: unknown, options: Record<string, () => void>) {
      mocks.verifierOptions = options;
      mocks.verifierContainer = _container as HTMLElement;
    }
    clear = mocks.clear;
    render = mocks.render;
  },
  PhoneAuthProvider: class {
    static credential = mocks.credential;
    verifyPhoneNumber = mocks.verify;
  },
  PhoneMultiFactorGenerator: {
    FACTOR_ID: 'phone',
    assertion: mocks.assertion,
  },
}));

import {
  createEnrollmentAttempt,
  createSignInAttempt,
  getMfaStatus,
  isE164,
  resendMfaVerification,
} from './mfa';

const user = { uid: 'one', emailVerified: true } as never;
const container = document.createElement('div');
const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => (resolve = done));
  return { promise, resolve };
};

beforeEach(() => {
  vi.resetAllMocks();
  mocks.auth.currentUser = user;
  mocks.factors = [];
  mocks.resolver.hints = [];
  mocks.reload.mockResolvedValue(undefined);
  mocks.getSession.mockResolvedValue('session');
  mocks.verify.mockResolvedValue('verification-id');
  mocks.render.mockResolvedValue(1);
  container.replaceChildren();
  mocks.credential.mockReturnValue('credential');
  mocks.assertion.mockReturnValue('assertion');
  mocks.enroll.mockResolvedValue(undefined);
});

describe('MFA service', () => {
  it('reloads status, counts only phone factors and rejects changed identity', async () => {
    mocks.factors = [{ factorId: 'totp' }, { factorId: 'phone' }];
    await expect(getMfaStatus(user)).resolves.toEqual({
      emailVerified: true,
      phoneEnrolled: true,
    });
    expect(mocks.reload).toHaveBeenCalledWith(user);
    const pending = deferred<void>();
    mocks.reload.mockReturnValue(pending.promise);
    const result = getMfaStatus(user);
    mocks.auth.currentUser = null;
    pending.resolve();
    await expect(result).rejects.toMatchObject({ code: 'app/mfa-context-changed' });
  });

  it('propagates reload failure instead of assuming eligibility', async () => {
    mocks.reload.mockRejectedValue({ code: 'auth/network-request-failed' });
    const flow = createEnrollmentAttempt(user);
    await expect(flow.send('+12345', true, container)).rejects.toMatchObject({
      code: 'auth/network-request-failed',
    });
    expect(mocks.getSession).not.toHaveBeenCalled();
    expect(mocks.verify).not.toHaveBeenCalled();
  });

  it('resends verification only for the current identity and propagates errors', async () => {
    mocks.sendVerification.mockRejectedValue({ code: 'auth/too-many-requests' });
    await expect(resendMfaVerification(user)).rejects.toMatchObject({
      code: 'auth/too-many-requests',
    });
    mocks.auth.currentUser = null;
    await expect(resendMfaVerification(user)).rejects.toMatchObject({
      code: 'app/mfa-context-changed',
    });
    expect(mocks.sendVerification).toHaveBeenCalledTimes(1);
  });

  it.each(['', '123', '+012', '+1 234', '+1234567890123456'])(
    'rejects malformed E.164 number %s',
    phone => {
      expect(isE164(phone)).toBe(false);
    }
  );

  it('requires consent, verification and an E.164 number before sending', async () => {
    const flow = createEnrollmentAttempt(user);
    await expect(flow.send('+12345', false, container)).rejects.toMatchObject({
      code: 'app/mfa-consent-required',
    });
    await expect(flow.send('bad', true, container)).rejects.toMatchObject({
      code: 'app/mfa-invalid-phone',
    });
    expect(mocks.verify).not.toHaveBeenCalled();
    mocks.auth.currentUser = { emailVerified: false };
    const unverified = createEnrollmentAttempt(mocks.auth.currentUser as never);
    await expect(unverified.send('+12345', true, container)).rejects.toMatchObject({
      code: 'app/mfa-email-unverified',
    });
    expect(mocks.getSession).not.toHaveBeenCalled();
  });

  it('sends with session and confirms only after enrollment succeeds', async () => {
    const flow = createEnrollmentAttempt(user);
    const ready = vi.fn();
    await flow.send('+12345', true, container, ready);
    expect(ready).toHaveBeenCalledTimes(1);
    expect(mocks.render.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.verify.mock.invocationCallOrder[0]
    );
    expect(mocks.verify).toHaveBeenCalledWith(
      { phoneNumber: '+12345', session: 'session' },
      expect.anything()
    );
    expect(mocks.clear).toHaveBeenCalledTimes(1);
    mocks.enroll.mockRejectedValueOnce({ code: 'auth/invalid-verification-code' });
    await expect(flow.confirm('123456')).rejects.toMatchObject({
      code: 'auth/invalid-verification-code',
    });
    await flow.confirm('123456');
    expect(mocks.credential).toHaveBeenCalledWith('verification-id', '123456');
    expect(mocks.enroll).toHaveBeenCalledWith('assertion');
  });

  it('suppresses and disposes a late send and serializes submissions', async () => {
    const pending = deferred<string>();
    mocks.verify.mockReturnValue(pending.promise);
    const flow = createEnrollmentAttempt(user);
    const result = flow.send('+12345', true, container);
    await vi.waitFor(() => expect(mocks.verify).toHaveBeenCalled());
    await expect(flow.send('+12345', true, container)).rejects.toMatchObject({
      code: 'app/mfa-busy',
    });
    flow.dispose();
    pending.resolve('secret-id');
    await expect(result).rejects.toMatchObject({ code: 'app/mfa-context-changed' });
    expect(mocks.clear).toHaveBeenCalledTimes(1);
    await expect(flow.confirm('123456')).rejects.toMatchObject({ code: 'app/mfa-context-changed' });
  });

  it('does not send after identity changes during session setup', async () => {
    const pending = deferred<string>();
    mocks.getSession.mockReturnValue(pending.promise);
    const flow = createEnrollmentAttempt(user);
    const result = flow.send('+12345', true, container);
    await vi.waitFor(() => expect(mocks.getSession).toHaveBeenCalled());
    mocks.auth.currentUser = { uid: 'other' };
    pending.resolve('session');
    await expect(result).rejects.toMatchObject({ code: 'app/mfa-context-changed' });
    expect(mocks.verify).not.toHaveBeenCalled();
  });

  it('clears the verifier after a send failure', async () => {
    mocks.verify.mockRejectedValue({ code: 'auth/too-many-requests' });
    const flow = createEnrollmentAttempt(user);
    await expect(flow.send('+12345', true, container)).rejects.toMatchObject({
      code: 'auth/too-many-requests',
    });
    expect(mocks.clear).toHaveBeenCalledTimes(1);
    await expect(flow.confirm('123456')).rejects.toMatchObject({ code: 'app/mfa-code-required' });
  });

  it('releases a pending render promptly and cleans late widget contents', async () => {
    const pending = deferred<number>();
    mocks.render.mockReturnValue(pending.promise);
    const flow = createEnrollmentAttempt(user);
    const result = flow.send('+12345', true, container);
    await vi.waitFor(() => expect(mocks.render).toHaveBeenCalled());
    flow.dispose();
    await expect(result).rejects.toMatchObject({ code: 'app/mfa-context-changed' });
    mocks.verifierContainer!.appendChild(document.createElement('span'));
    pending.resolve(1);
    await vi.waitFor(() => expect(mocks.verifierContainer!.childNodes).toHaveLength(0));
    expect(container.childNodes).toHaveLength(0);
    expect(mocks.clear).toHaveBeenCalledTimes(1);
    expect(mocks.verify).not.toHaveBeenCalled();
  });

  it('expires a pending reCAPTCHA and releases the verifier', async () => {
    mocks.verify.mockReturnValue(new Promise(() => {}));
    const flow = createEnrollmentAttempt(user);
    const result = flow.send('+12345', true, container);
    await vi.waitFor(() => expect(mocks.verify).toHaveBeenCalled());
    mocks.verifierOptions['expired-callback']();
    await expect(result).rejects.toMatchObject({ code: 'auth/session-expired' });
    expect(mocks.clear).toHaveBeenCalledTimes(1);
  });

  it('suppresses a late enrollment confirmation after cancellation', async () => {
    const pending = deferred<void>();
    mocks.enroll.mockReturnValue(pending.promise);
    const flow = createEnrollmentAttempt(user);
    await flow.send('+12345', true, container);
    const result = flow.confirm('123456');
    flow.dispose();
    pending.resolve();
    await expect(result).rejects.toMatchObject({ code: 'app/mfa-context-changed' });
  });

  it('keeps every phone hint and resolves the chosen factor only after verification', async () => {
    mocks.auth.currentUser = null;
    const hint = { factorId: 'phone', uid: 'two', phoneNumber: '+**22' };
    mocks.resolver.hints = [
      { factorId: 'phone', uid: 'one', phoneNumber: '+**11' },
      { factorId: 'totp', uid: 'ignored' },
      hint,
    ];
    mocks.resolver.resolveSignIn.mockImplementation(async () => {
      mocks.auth.currentUser = user;
      return { user };
    });
    const flow = createSignInAttempt({} as never, null);
    expect(flow.hints).toEqual([
      { uid: 'one', phoneNumber: '+**11' },
      { uid: 'two', phoneNumber: '+**22' },
    ]);
    await expect(flow.send('two', false, container)).rejects.toMatchObject({
      code: 'app/mfa-consent-required',
    });
    await flow.send('two', true, container);
    expect(mocks.verify).toHaveBeenCalledWith(
      { multiFactorHint: hint, session: mocks.resolver.session },
      expect.anything()
    );
    expect(mocks.resolver.resolveSignIn).not.toHaveBeenCalled();
    await expect(flow.confirm('123456')).resolves.toEqual({ user });
    expect(mocks.resolver.resolveSignIn).toHaveBeenCalledWith('assertion');
  });

  it('rejects unsupported factors and suppresses a late resolution', async () => {
    mocks.auth.currentUser = null;
    const pending = deferred<{ user: typeof user }>();
    mocks.resolver.hints = [{ factorId: 'phone', uid: 'one', phoneNumber: '+**11' }];
    mocks.resolver.resolveSignIn.mockReturnValue(pending.promise);
    const flow = createSignInAttempt({} as never, null);
    await expect(flow.send('missing', true, container)).rejects.toMatchObject({
      code: 'app/mfa-unsupported-factor',
    });
    await flow.send('one', true, container);
    const result = flow.confirm('123456');
    flow.dispose();
    mocks.auth.currentUser = user;
    pending.resolve({ user });
    await expect(result).rejects.toMatchObject({ code: 'app/mfa-context-changed' });
  });

  it('refuses to create a challenge under a changed initial identity', () => {
    mocks.auth.currentUser = { uid: 'other' };
    expect(() => createSignInAttempt({} as never, null)).toThrow();
  });

  it('retains a challenge for retry after an invalid code', async () => {
    mocks.auth.currentUser = null;
    mocks.resolver.hints = [{ factorId: 'phone', uid: 'one', phoneNumber: '+15551234567' }];
    mocks.resolver.resolveSignIn
      .mockRejectedValueOnce({ code: 'auth/invalid-verification-code' })
      .mockImplementationOnce(async () => {
        mocks.auth.currentUser = user;
        return { user };
      });
    const flow = createSignInAttempt({} as never, null);
    expect(flow.hints[0].phoneNumber).toBe('+*******4567');
    await flow.send('one', true, container);
    await expect(flow.confirm('bad')).rejects.toMatchObject({
      code: 'auth/invalid-verification-code',
    });
    await expect(flow.confirm('good')).resolves.toEqual({ user });
  });

  it.each(['auth/network-request-failed', 'auth/too-many-requests', 'auth/captcha-check-failed'])(
    'does not resolve sign-in after SMS send fails with %s',
    async code => {
      mocks.auth.currentUser = null;
      mocks.resolver.hints = [{ factorId: 'phone', uid: 'one', phoneNumber: '+**11' }];
      mocks.verify.mockRejectedValue({ code });
      const flow = createSignInAttempt({} as never, null);
      await expect(flow.send('one', true, container)).rejects.toMatchObject({ code });
      expect(mocks.resolver.resolveSignIn).not.toHaveBeenCalled();
      expect(mocks.clear).toHaveBeenCalledTimes(1);
    }
  );

  it('propagates a recent-login requirement without reporting enrollment', async () => {
    const flow = createEnrollmentAttempt(user);
    await flow.send('+12345', true, container);
    mocks.enroll.mockRejectedValue({ code: 'auth/requires-recent-login' });
    await expect(flow.confirm('123456')).rejects.toMatchObject({
      code: 'auth/requires-recent-login',
    });
  });

  it('propagates an expired sign-in code without resolving the challenge', async () => {
    mocks.auth.currentUser = null;
    mocks.resolver.hints = [{ factorId: 'phone', uid: 'one', phoneNumber: '+**11' }];
    mocks.resolver.resolveSignIn.mockRejectedValue({ code: 'auth/code-expired' });
    const flow = createSignInAttempt({} as never, null);
    await flow.send('one', true, container);
    await expect(flow.confirm('123456')).rejects.toMatchObject({ code: 'auth/code-expired' });
  });

  it('does not enroll when assertion creation fails', async () => {
    const flow = createEnrollmentAttempt(user);
    await flow.send('+12345', true, container);
    mocks.assertion.mockImplementationOnce(() => {
      throw new Error('assertion rejected');
    });
    await expect(flow.confirm('123456')).rejects.toThrow('assertion rejected');
    expect(mocks.enroll).not.toHaveBeenCalled();
  });

  it('does not log or persist the phone, code or verification id', async () => {
    const storage = vi.spyOn(Storage.prototype, 'setItem');
    const log = vi.spyOn(console, 'log');
    const flow = createEnrollmentAttempt(user);
    await flow.send('+12345', true, container);
    await flow.confirm('123456');
    expect(storage).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
    storage.mockRestore();
    log.mockRestore();
  });
});
