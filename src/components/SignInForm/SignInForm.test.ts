import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

const mocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  push: vi.fn(),
  notify: vi.fn(),
  query: {} as Record<string, unknown>,
  user: { value: null as unknown },
  challenge: null as unknown,
}));

vi.mock('@/composables/useAuth/useAuth', async () => {
  const { shallowRef } = await import('vue');
  mocks.user = shallowRef(null);
  return { useAuth: () => ({ user: mocks.user }) };
});

vi.mock('@/services/auth/mfa', () => ({
  createSignInAttempt: () => mocks.challenge,
  getMfaAuthContext: () => mocks.user.value,
  isMfaRequired: (error: { code?: string }) => error?.code === 'auth/multi-factor-auth-required',
  isMfaExpired: (error: { code?: string }) => error?.code === 'auth/code-expired',
}));

vi.mock('@/composables/useNotifications/useNotifications', () => ({
  useNotifications: () => ({ show: mocks.notify }),
}));

vi.mock('@/services/firebase/firebase', () => ({
  isFirebaseConfigured: true,
  FirebaseNotConfiguredError: class extends Error {},
}));

vi.mock('@/services/auth/auth', () => ({
  signIn: mocks.signIn,
  getErrorMessage: (error: { code?: string }) => `mapped:${error?.code}`,
  getAuthErrorKey: (error: { code?: string }) =>
    `authErrors.${
      (
        {
          'auth/wrong-password': 'invalidCredentials',
        } as Record<string, string>
      )[error?.code ?? ''] ?? 'generic'
    }`,
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mocks.push }),
  useRoute: () => ({ query: mocks.query }),
}));

import i18n from '@/common/translations/i18n';
import SignInForm from './SignInForm.vue';

const mountForm = () =>
  mount(SignInForm, { global: { stubs: { 'router-link': { template: '<a><slot /></a>' } } } });

const fill = async (wrapper: ReturnType<typeof mountForm>, email: string, password: string) => {
  await wrapper.find('#email').setValue(email);
  await wrapper.find('#password').setValue(password);
};

describe('SignInForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.query = {};
    mocks.user.value = null;
    mocks.challenge = null;
    mocks.signIn.mockResolvedValue({});
  });

  it('shows inline errors and does not call the service for an empty form', async () => {
    const wrapper = mountForm();

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="email-error"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="password-error"]').exists()).toBe(true);
    expect(mocks.signIn).not.toHaveBeenCalled();
  });

  it('rejects an invalid email and a short password', async () => {
    const wrapper = mountForm();
    await fill(wrapper, 'not-an-email', '123');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="email-error"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="password-error"]').exists()).toBe(true);
    expect(mocks.signIn).not.toHaveBeenCalled();
  });

  it('signs in with the form values (remember me off) and navigates home', async () => {
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(mocks.signIn).toHaveBeenCalledWith('a@b.com', 'secret1', false);
    expect(mocks.push).toHaveBeenCalledWith('/');
    expect(mocks.notify).toHaveBeenCalledWith('auth.signIn.success');
  });

  it('passes remember me when checked', async () => {
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('#remember').setValue(true);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(mocks.signIn).toHaveBeenCalledWith('a@b.com', 'secret1', true);
  });

  it('navigates to the redirect query path after success', async () => {
    mocks.query = { redirect: '/profile' };
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(mocks.push).toHaveBeenCalledWith('/profile');
  });

  it('ignores external redirect targets', async () => {
    mocks.query = { redirect: '//evil.example.com' };
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(mocks.push).toHaveBeenCalledWith('/');
  });

  it('shows the mapped error message when sign in fails and does not navigate', async () => {
    mocks.signIn.mockRejectedValue({ code: 'auth/wrong-password' });
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="form-error"]').text()).toBe('Incorrect email or password');
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it('disables the submit button while the request is pending', async () => {
    let finish: (value: unknown) => void = () => undefined;
    mocks.signIn.mockReturnValue(new Promise(resolve => (finish = resolve)));
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-test="submit"]').attributes('disabled')).toBeDefined();

    finish({});
    await flushPromises();
    expect(wrapper.find('[data-test="submit"]').attributes('disabled')).toBeUndefined();
  });

  it('offers email and password sign-in without social sign-in', () => {
    const wrapper = mountForm();

    expect(wrapper.find('[data-test="google-signin"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="facebook-signin"]').exists()).toBe(false);
    expect(wrapper.find('#email').exists()).toBe(true);
    expect(wrapper.find('#password').exists()).toBe(true);
  });

  it('requires consent, resolves the selected phone and only then navigates safely', async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    const resolvedUser = { uid: 'one' };
    const confirm = vi.fn().mockImplementation(async () => {
      mocks.user.value = resolvedUser;
      return { user: resolvedUser };
    });
    const dispose = vi.fn();
    mocks.challenge = {
      hints: [
        { uid: 'one', phoneNumber: '+**11' },
        { uid: 'two', phoneNumber: '+**22' },
      ],
      send,
      confirm,
      dispose,
    };
    mocks.query = { redirect: '//invalid.example' };
    mocks.signIn.mockRejectedValue({ code: 'auth/multi-factor-auth-required' });
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('#remember').setValue(true);
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(mocks.signIn).toHaveBeenCalledWith('a@b.com', 'secret1', true);
    expect(mocks.push).not.toHaveBeenCalled();
    expect(wrapper.findAll('input[type="radio"]')).toHaveLength(2);
    await wrapper.findAll('input[type="radio"]')[1].setValue();
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Send SMS code')!
      .trigger('click');
    expect(send).not.toHaveBeenCalled();
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Send SMS code')!
      .trigger('click');
    await flushPromises();
    expect(send).toHaveBeenCalledWith('two', true, expect.any(HTMLElement), expect.any(Function));
    expect(mocks.push).not.toHaveBeenCalled();
    await wrapper.get('#signin-mfa-code').setValue('123456');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(confirm).toHaveBeenCalledWith('123456');
    expect(mocks.push).toHaveBeenCalledWith('/');
    expect(mocks.notify).toHaveBeenCalledWith('auth.signIn.success');
    expect(dispose).toHaveBeenCalled();
  });

  it('does not navigate on an unsupported hint or a late resolution after cancellation', async () => {
    let finish!: (value: unknown) => void;
    const confirm = vi.fn().mockReturnValue(new Promise(resolve => (finish = resolve)));
    const dispose = vi.fn();
    mocks.challenge = { hints: [], send: vi.fn(), confirm, dispose };
    mocks.signIn.mockRejectedValue({ code: 'auth/multi-factor-auth-required' });
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.text()).toContain('No supported phone factor');
    expect(mocks.push).not.toHaveBeenCalled();
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Cancel')!
      .trigger('click');
    expect(dispose).toHaveBeenCalled();

    mocks.challenge = {
      hints: [{ uid: 'one', phoneNumber: '+**11' }],
      send: vi.fn().mockResolvedValue(undefined),
      confirm,
      dispose,
    };
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Send SMS code')!
      .trigger('click');
    await flushPromises();
    await wrapper.get('#signin-mfa-code').setValue('123456');
    await wrapper.find('form').trigger('submit');
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Cancel')!
      .trigger('click');
    finish({ user: { uid: 'one' } });
    await flushPromises();
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });

  it('invalidates a pending challenge when the authentication identity changes', async () => {
    let finish!: (value: unknown) => void;
    const send = vi.fn().mockReturnValue(new Promise(resolve => (finish = resolve)));
    const dispose = vi.fn();
    mocks.challenge = {
      hints: [{ uid: 'one', phoneNumber: '+**11' }],
      send,
      confirm: vi.fn(),
      dispose,
    };
    mocks.signIn.mockRejectedValue({ code: 'auth/multi-factor-auth-required' });
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Send SMS code')!
      .trigger('click');
    mocks.user.value = { uid: 'other' };
    finish(undefined);
    await flushPromises();
    expect(dispose).toHaveBeenCalled();
    expect(wrapper.find('#signin-mfa-code').exists()).toBe(false);
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });

  it('serializes repeated challenge sends', async () => {
    let finish!: (value: unknown) => void;
    const send = vi.fn().mockReturnValue(new Promise(resolve => (finish = resolve)));
    mocks.challenge = {
      hints: [{ uid: 'one', phoneNumber: '+**11' }],
      send,
      confirm: vi.fn(),
      dispose: vi.fn(),
    };
    mocks.signIn.mockRejectedValue({ code: 'auth/multi-factor-auth-required' });
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    await wrapper.get('input[type="checkbox"]').setValue(true);
    const button = wrapper.findAll('button').find(item => item.text() === 'Send SMS code')!;
    await button.trigger('click');
    await button.trigger('click');
    expect(send).toHaveBeenCalledTimes(1);
    finish(undefined);
    await flushPromises();
  });

  it('shows a rejected code without navigating and retranslates the challenge', async () => {
    mocks.challenge = {
      hints: [{ uid: 'one', phoneNumber: '+**11' }],
      send: vi.fn().mockResolvedValue(undefined),
      confirm: vi.fn().mockRejectedValue({ code: 'auth/invalid-verification-code' }),
      dispose: vi.fn(),
    };
    mocks.signIn.mockRejectedValue({ code: 'auth/multi-factor-auth-required' });
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    i18n.global.locale.value = 'pl';
    await flushPromises();
    expect(wrapper.text()).toContain('Numer telefonu jest przekazywany');
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Wyślij kod SMS')!
      .trigger('click');
    await flushPromises();
    await wrapper.get('#signin-mfa-code').setValue('bad');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-test="form-error"]').exists()).toBe(true);
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
    i18n.global.locale.value = 'en';
  });

  it('rejects a challenge if identity changes while credentials are pending', async () => {
    let reject!: (reason: unknown) => void;
    mocks.signIn.mockReturnValue(new Promise((_resolve, fail) => (reject = fail)));
    mocks.challenge = { hints: [], dispose: vi.fn() };
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    mocks.user.value = { uid: 'other' };
    mocks.user.value = null;
    reject({ code: 'auth/multi-factor-auth-required' });
    await flushPromises();
    expect(wrapper.text()).not.toContain('No supported phone factor');
    expect(wrapper.text()).toContain('Your sign-in context changed');
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it('does not navigate when a pending resolution finishes after unmount', async () => {
    let finish!: (value: unknown) => void;
    const dispose = vi.fn();
    mocks.challenge = {
      hints: [{ uid: 'one', phoneNumber: '+**11' }],
      send: vi.fn().mockResolvedValue(undefined),
      confirm: vi.fn().mockReturnValue(new Promise(resolve => (finish = resolve))),
      dispose,
    };
    mocks.signIn.mockRejectedValue({ code: 'auth/multi-factor-auth-required' });
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Send SMS code')!
      .trigger('click');
    await flushPromises();
    await wrapper.get('#signin-mfa-code').setValue('123456');
    await wrapper.find('form').trigger('submit');
    wrapper.unmount();
    finish({ user: { uid: 'one' } });
    await flushPromises();
    expect(dispose).toHaveBeenCalled();
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });

  it('disposes an expired challenge and requires a restart', async () => {
    const dispose = vi.fn();
    mocks.challenge = {
      hints: [{ uid: 'one', phoneNumber: '+**11' }],
      send: vi.fn().mockResolvedValue(undefined),
      confirm: vi.fn().mockRejectedValue({ code: 'auth/code-expired' }),
      dispose,
    };
    mocks.signIn.mockRejectedValue({ code: 'auth/multi-factor-auth-required' });
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Send SMS code')!
      .trigger('click');
    await flushPromises();
    await wrapper.get('#signin-mfa-code').setValue('123456');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(dispose).toHaveBeenCalled();
    expect(wrapper.find('#signin-mfa-code').exists()).toBe(false);
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });

  it('does not navigate if identity changes while resolution is pending', async () => {
    let finish!: (value: unknown) => void;
    const confirm = vi.fn().mockReturnValue(new Promise(resolve => (finish = resolve)));
    const dispose = vi.fn();
    mocks.challenge = {
      hints: [{ uid: 'one', phoneNumber: '+**11' }],
      send: vi.fn().mockResolvedValue(undefined),
      confirm,
      dispose,
    };
    mocks.signIn.mockRejectedValue({ code: 'auth/multi-factor-auth-required' });
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Send SMS code')!
      .trigger('click');
    await flushPromises();
    await wrapper.get('#signin-mfa-code').setValue('123456');
    await wrapper.find('form').trigger('submit');
    mocks.user.value = { uid: 'other' };
    const resultUser = { uid: 'one' };
    mocks.user.value = resultUser;
    finish({ user: resultUser });
    await flushPromises();
    expect(dispose).toHaveBeenCalled();
    expect(mocks.push).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });
});

describe('SignInForm placeholder contrast', () => {
  const options = {
    global: { stubs: { Modal: true, 'router-link': { template: '<a><slot /></a>' } } },
  };

  it('inputs use accessible placeholder colours', () => {
    const count = 2;
    const inputs = mount(SignInForm, options)
      .findAll('input')
      .filter(i => ['text', 'email', 'password'].includes(i.attributes('type') ?? 'text'));
    expect(inputs.length).toBe(count);

    for (const input of inputs) {
      const classes = input.classes();
      expect(classes).not.toContain('placeholder:text-gray-400');
      expect(classes).not.toContain('dark:placeholder:text-gray-400');
      expect(classes).toContain('placeholder:text-gray-500');
      expect(classes).toContain('dark:placeholder:text-gray-300');
    }
  });
});

describe('SignInForm after a language change', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.query = {};
  });

  afterEach(() => {
    i18n.global.locale.value = 'en';
  });

  it('re-translates a visible sign-in error', async () => {
    mocks.signIn.mockRejectedValue({ code: 'auth/wrong-password' });
    const wrapper = mountForm();
    await fill(wrapper, 'a@b.com', 'secret1');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-test="form-error"]').text()).toBe('Incorrect email or password');

    i18n.global.locale.value = 'pl';
    await flushPromises();

    expect(wrapper.find('[data-test="form-error"]').text()).toBe('Nieprawidłowy e-mail lub hasło');
  });

  it('re-translates visible validation messages', async () => {
    const wrapper = mountForm();
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-test="email-error"]').text()).toBe('This field is required');

    i18n.global.locale.value = 'pl';
    await flushPromises();

    expect(wrapper.find('[data-test="email-error"]').text()).toBe('To pole jest wymagane');
  });
});
