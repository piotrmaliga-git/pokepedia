import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

const mocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  signInWithGoogle: vi.fn(),
  signInWithFacebook: vi.fn(),
  push: vi.fn(),
  query: {} as Record<string, unknown>,
}));

vi.mock('@/firebase', () => ({
  isFirebaseConfigured: true,
  FirebaseNotConfiguredError: class extends Error {},
}));

vi.mock('@/services/auth', () => ({
  signIn: mocks.signIn,
  signInWithGoogle: mocks.signInWithGoogle,
  signInWithFacebook: mocks.signInWithFacebook,
  getErrorMessage: (error: { code?: string }) => `mapped:${error?.code}`,
  getAuthErrorKey: (error: { code?: string }) =>
    `authErrors.${
      (
        {
          'auth/wrong-password': 'invalidCredentials',
          'auth/popup-closed-by-user': 'popupClosed',
        } as Record<string, string>
      )[error?.code ?? ''] ?? 'generic'
    }`,
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mocks.push }),
  useRoute: () => ({ query: mocks.query }),
}));

vi.mock('@iconify/vue', () => ({ Icon: { template: '<i />' } }));

import i18n from '@/i18n';
import SignInForm from '@views/Auth/SignIn/SignInForm.vue';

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
    mocks.signIn.mockResolvedValue({});
    mocks.signInWithGoogle.mockResolvedValue({});
    mocks.signInWithFacebook.mockResolvedValue({});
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

  it('signs in with Google and Facebook', async () => {
    const wrapper = mountForm();

    await wrapper.find('[data-test="google-signin"]').trigger('click');
    await flushPromises();
    await wrapper.find('[data-test="facebook-signin"]').trigger('click');
    await flushPromises();

    expect(mocks.signInWithGoogle).toHaveBeenCalledTimes(1);
    expect(mocks.signInWithFacebook).toHaveBeenCalledTimes(1);
    expect(mocks.push).toHaveBeenCalledTimes(2);
  });

  it('shows a mapped error when social sign-in fails', async () => {
    mocks.signInWithGoogle.mockRejectedValue({ code: 'auth/popup-closed-by-user' });
    const wrapper = mountForm();

    await wrapper.find('[data-test="google-signin"]').trigger('click');
    await flushPromises();

    expect(wrapper.find('[data-test="form-error"]').text()).toBe(
      i18n.global.t('authErrors.popupClosed')
    );
    expect(mocks.push).not.toHaveBeenCalled();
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
