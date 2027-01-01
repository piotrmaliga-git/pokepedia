import {
  getMultiFactorResolver,
  multiFactor,
  PhoneAuthProvider,
  PhoneMultiFactorGenerator,
  RecaptchaVerifier,
  reload,
  sendEmailVerification,
  type MultiFactorError,
  type PhoneMultiFactorInfo,
  type User,
  type UserCredential,
} from 'firebase/auth';

import { getFirebaseAuth } from '@/services/firebase/firebase';

const fail = (code: string): never => {
  throw Object.assign(new Error('MFA operation unavailable.'), { code });
};

/** Reload before making eligibility or status decisions. */
export const getMfaStatus = async (user: User) => {
  const auth = getFirebaseAuth();
  if (auth.currentUser !== user) fail('app/mfa-context-changed');
  await reload(user);
  if (auth.currentUser !== user) fail('app/mfa-context-changed');
  return {
    emailVerified: user.emailVerified,
    phoneEnrolled: multiFactor(user).enrolledFactors.some(
      factor => factor.factorId === PhoneMultiFactorGenerator.FACTOR_ID
    ),
  };
};

export const resendMfaVerification = async (user: User): Promise<void> => {
  const auth = getFirebaseAuth();
  if (auth.currentUser !== user) fail('app/mfa-context-changed');
  await sendEmailVerification(user);
  if (auth.currentUser !== user) fail('app/mfa-context-changed');
};

export const isE164 = (phone: string): boolean => /^\+[1-9]\d{1,14}$/.test(phone);

export const getMfaAuthContext = (): User | null => getFirebaseAuth().currentUser;

export const isMfaRequired = (error: unknown): boolean =>
  (error as { code?: string } | null)?.code === 'auth/multi-factor-auth-required';

export const isMfaExpired = (error: unknown): boolean =>
  [
    'auth/code-expired',
    'auth/session-expired',
    'auth/invalid-multi-factor-session',
    'auth/captcha-check-failed',
    'auth/invalid-app-credential',
  ].includes((error as { code?: string } | null)?.code ?? '');

/**
 * An attempt owns its Firebase verifier and verification ID. Call dispose on
 * cancellation, unmount or context change; it suppresses late results.
 */
const createAttempt = (contextValid: () => boolean) => {
  const auth = getFirebaseAuth();
  let disposed = false;
  let busy = false;
  let verificationId: string | undefined;
  let verifier: RecaptchaVerifier | undefined;
  let verifierContainer: HTMLElement | undefined;
  let cancelPending!: (reason: string) => void;
  const cancelled = new Promise<string>(resolve => (cancelPending = resolve));

  const clearVerifier = () => {
    const owned = verifier;
    const mount = verifierContainer;
    verifier = undefined;
    verifierContainer = undefined;
    try {
      owned?.clear();
    } finally {
      mount?.remove();
    }
  };
  const dispose = (reason = 'app/mfa-context-changed') => {
    if (disposed) return;
    disposed = true;
    verificationId = undefined;
    clearVerifier();
    cancelPending(reason);
  };
  const check = () => {
    if (disposed || !contextValid()) {
      dispose();
      fail('app/mfa-context-changed');
    }
  };
  const run = async <T>(action: () => Promise<T>): Promise<T> => {
    check();
    if (busy) fail('app/mfa-busy');
    busy = true;
    try {
      return await Promise.race([action(), cancelled.then(reason => fail(reason))]);
    } finally {
      busy = false;
    }
  };
  const send = async (
    consent: boolean,
    container: HTMLElement,
    options: () => Promise<Parameters<PhoneAuthProvider['verifyPhoneNumber']>[0]>,
    onReady?: () => void
  ) =>
    run(async () => {
      if (!consent) fail('app/mfa-consent-required');
      verificationId = undefined;
      clearVerifier();
      const phoneOptions = await options();
      check();
      const mount = document.createElement('div');
      container.appendChild(mount);
      verifierContainer = mount;
      try {
        const owned = new RecaptchaVerifier(auth, mount, {
          'expired-callback': () => {
            if (verifier === owned) dispose('auth/session-expired');
          },
          'error-callback': () => {
            if (verifier === owned) dispose('auth/captcha-check-failed');
          },
        });
        verifier = owned;
        await owned.render();
        if (disposed) {
          mount.replaceChildren();
          fail('app/mfa-context-changed');
        }
        check();
        onReady?.();
        const id = await new PhoneAuthProvider(auth).verifyPhoneNumber(phoneOptions, owned);
        check();
        verificationId = id;
      } finally {
        clearVerifier();
      }
    });
  const confirm = async <T>(
    code: string,
    resolve: (assertion: ReturnType<typeof PhoneMultiFactorGenerator.assertion>) => Promise<T>
  ) =>
    run(async () => {
      const id = verificationId;
      if (!id || !code.trim()) return fail('app/mfa-code-required');
      const credential = PhoneAuthProvider.credential(id, code.trim());
      const assertion = PhoneMultiFactorGenerator.assertion(credential);
      const result = await resolve(assertion);
      if (disposed) fail('app/mfa-context-changed');
      verificationId = undefined;
      return result;
    });

  return { send, confirm, dispose, check };
};

export const createEnrollmentAttempt = (user: User) => {
  const auth = getFirebaseAuth();
  const attempt = createAttempt(() => auth.currentUser === user);
  return {
    dispose: attempt.dispose,
    send: (phone: string, consent: boolean, container: HTMLElement, onReady?: () => void) =>
      attempt.send(
        consent,
        container,
        async () => {
          if (!isE164(phone)) fail('app/mfa-invalid-phone');
          const status = await getMfaStatus(user);
          attempt.check();
          if (!status.emailVerified) fail('app/mfa-email-unverified');
          const session = await multiFactor(user).getSession();
          attempt.check();
          return { phoneNumber: phone, session };
        },
        onReady
      ),
    confirm: (code: string) =>
      attempt.confirm(code, async assertion => {
        attempt.check();
        await multiFactor(user).enroll(assertion);
        attempt.check();
      }),
  };
};

export const createSignInAttempt = (error: unknown, initialUser: User | null) => {
  const auth = getFirebaseAuth();
  if (auth.currentUser !== initialUser) fail('app/mfa-context-changed');
  let resolver: ReturnType<typeof getMultiFactorResolver> | undefined = getMultiFactorResolver(
    auth,
    error as MultiFactorError
  );
  const phoneHints = resolver.hints.filter(
    (hint): hint is PhoneMultiFactorInfo => hint.factorId === PhoneMultiFactorGenerator.FACTOR_ID
  );
  const attempt = createAttempt(() => auth.currentUser === initialUser);
  return {
    hints: phoneHints.map(hint => ({
      uid: hint.uid,
      phoneNumber: hint.phoneNumber.replace(/\d(?=(?:\D*\d){4})/g, '*'),
    })),
    dispose: () => {
      attempt.dispose();
      resolver = undefined;
      phoneHints.length = 0;
    },
    send: (uid: string, consent: boolean, container: HTMLElement, onReady?: () => void) =>
      attempt.send(
        consent,
        container,
        async () => {
          const hint = phoneHints.find(item => item.uid === uid);
          if (!hint) return fail('app/mfa-unsupported-factor');
          if (!resolver) return fail('app/mfa-context-changed');
          return { multiFactorHint: hint, session: resolver.session };
        },
        onReady
      ),
    confirm: (code: string): Promise<UserCredential> =>
      attempt.confirm(code, async assertion => {
        attempt.check();
        if (!resolver) return fail('app/mfa-context-changed');
        const result = await resolver.resolveSignIn(assertion);
        if (auth.currentUser !== result.user) fail('app/mfa-context-changed');
        return result;
      }),
  };
};
