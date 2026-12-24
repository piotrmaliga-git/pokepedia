import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

const mocks = vi.hoisted(() => ({
  signUp: vi.fn(),
  resend: vi.fn(),
  push: vi.fn(),
}));

vi.mock('@/services/firebase/firebase', () => ({
  isFirebaseConfigured: true,
  FirebaseNotConfiguredError: class extends Error {},
}));

vi.mock('@/services/auth/auth', () => ({
  signUp: mocks.signUp,
  resendVerificationEmail: mocks.resend,
  getErrorMessage: (error: { code?: string }) => `mapped:${error?.code}`,
  getAuthErrorKey: (error: { code?: string }) =>
    `authErrors.${
      (
        {
          'auth/too-many-requests': 'tooManyRequests',
          'auth/email-already-in-use': 'emailInUse',
        } as Record<string, string>
      )[error?.code ?? ''] ?? 'generic'
    }`,
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mocks.push }),
}));

import i18n from '@/common/translations/i18n';
import SignUpForm from './SignUpForm.vue';

const mountForm = () =>
  mount(SignUpForm, {
    global: { stubs: { Modal: true, 'router-link': { template: '<a><slot /></a>' } } },
  });

type Wrapper = ReturnType<typeof mountForm>;

const fillValid = async (wrapper: Wrapper, overrides: Record<string, string> = {}) => {
  const values = {
    firstName: 'Ash',
    lastName: 'Ketchum',
    email: 'ash@pallet.town',
    password: 'secret1',
    confirmPassword: 'secret1',
    ...overrides,
  };
  for (const [id, value] of Object.entries(values)) {
    await wrapper.find(`#${id}`).setValue(value);
  }
};

describe('SignUpForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.signUp.mockResolvedValue({ user: {}, profileUpdated: true, verificationEmailSent: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('uses password inputs for password and confirmation', () => {
    const wrapper = mountForm();

    expect(wrapper.find('#password').attributes('type')).toBe('password');
    expect(wrapper.find('#confirmPassword').attributes('type')).toBe('password');
  });

  it('shows inline errors and skips the service for an empty form', async () => {
    const wrapper = mountForm();

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    for (const field of [
      'firstName',
      'lastName',
      'email',
      'password',
      'confirmPassword',
      'terms',
    ]) {
      expect(wrapper.find(`[data-test="${field}-error"]`).exists()).toBe(true);
    }
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it('requires accepting the terms', async () => {
    const wrapper = mountForm();
    await fillValid(wrapper);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="terms-error"]').exists()).toBe(true);
    expect(mocks.signUp).not.toHaveBeenCalled();
  });

  it('validates the confirmation against the current password (reactive)', async () => {
    const wrapper = mountForm();
    await fillValid(wrapper);
    await wrapper.find('#terms').setValue(true);

    await wrapper.find('#password').setValue('another-secret');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="confirmPassword-error"]').exists()).toBe(true);
    expect(mocks.signUp).not.toHaveBeenCalled();

    await wrapper.find('#confirmPassword').setValue('another-secret');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(mocks.signUp).toHaveBeenCalledTimes(1);
  });

  it('calls signUp with the form values, shows a verification message and navigates home', async () => {
    vi.useFakeTimers();
    const wrapper = mountForm();
    await fillValid(wrapper);
    await wrapper.find('#terms').setValue(true);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(mocks.signUp).toHaveBeenCalledWith('ash@pallet.town', 'secret1', 'Ash', 'Ketchum');
    expect(wrapper.find('[data-test="form-success"]').text()).toContain('verification email');
    expect(mocks.push).not.toHaveBeenCalled();

    vi.runAllTimers();
    expect(mocks.push).toHaveBeenCalledWith('/');
  });

  const submitValid = async (wrapper: Wrapper) => {
    await fillValid(wrapper);
    await wrapper.find('#terms').setValue(true);
    await wrapper.find('form').trigger('submit');
    await flushPromises();
  };

  it('keeps the profile-failure warning factual, without redirecting', async () => {
    vi.useFakeTimers();
    mocks.signUp.mockResolvedValue({
      user: {},
      profileUpdated: false,
      verificationEmailSent: true,
    });
    const wrapper = mountForm();

    await submitValid(wrapper);
    vi.advanceTimersByTime(30000);
    await flushPromises();

    expect(wrapper.find('[data-test="form-error"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="form-success"]').text()).toContain('Account created');
    expect(wrapper.find('[data-test="form-success"]').text()).toContain('signed in');
    const warnings = wrapper.findAll('[data-test="form-warning"]');
    expect(warnings).toHaveLength(1);
    expect(warnings[0].text()).toContain("couldn't save your name");
    expect(warnings[0].text()).not.toMatch(/later|update/i);
    expect(wrapper.find('[data-test="resend"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="continue-home"]').exists()).toBe(true);
    expect(mocks.push).not.toHaveBeenCalled();
  });

  describe('when the verification email fails', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      mocks.signUp.mockResolvedValue({
        user: { uid: 'u1' },
        profileUpdated: true,
        verificationEmailSent: false,
      });
    });

    it('stays on the page, keeps the warning and blocks a second sign up', async () => {
      const wrapper = mountForm();

      await submitValid(wrapper);
      vi.advanceTimersByTime(60000);
      await flushPromises();

      expect(mocks.push).not.toHaveBeenCalled();
      expect(wrapper.find('[data-test="form-success"]').text()).toContain('Account created');
      const warnings = wrapper.findAll('[data-test="form-warning"]');
      expect(warnings).toHaveLength(1);
      expect(warnings[0].text()).toContain("couldn't send the verification email");
      expect(wrapper.find('#email').exists()).toBe(false);
      expect(wrapper.find('[data-test="submit"]').exists()).toBe(false);
      expect(wrapper.find('[data-test="continue-home"]').exists()).toBe(true);

      await wrapper.find('form').trigger('submit');
      await flushPromises();
      expect(mocks.signUp).toHaveBeenCalledTimes(1);
    });

    it('resends the verification email and shows a sent notice', async () => {
      mocks.resend.mockResolvedValue(undefined);
      const wrapper = mountForm();
      await submitValid(wrapper);

      await wrapper.find('[data-test="resend"]').trigger('click');
      await flushPromises();

      expect(mocks.resend).toHaveBeenCalledWith({ uid: 'u1' });
      expect(wrapper.find('[data-test="resend-success"]').text()).toContain('ash@pallet.town');
      expect(wrapper.find('[data-test="form-warning"]').exists()).toBe(false);
      expect(wrapper.find('[data-test="continue-home"]').exists()).toBe(true);
    });

    it('disables the resend button while sending', async () => {
      let finish: () => void = () => undefined;
      mocks.resend.mockReturnValue(new Promise<void>(resolve => (finish = resolve)));
      const wrapper = mountForm();
      await submitValid(wrapper);

      await wrapper.find('[data-test="resend"]').trigger('click');

      expect(wrapper.find('[data-test="resend"]').attributes('disabled')).toBeDefined();
      finish();
      await flushPromises();
    });

    it('shows the mapped error when resending fails and keeps the button', async () => {
      mocks.resend.mockRejectedValue({ code: 'auth/too-many-requests' });
      const wrapper = mountForm();
      await submitValid(wrapper);

      await wrapper.find('[data-test="resend"]').trigger('click');
      await flushPromises();

      expect(wrapper.find('[data-test="resend-error"]').text()).toBe(
        i18n.global.t('authErrors.tooManyRequests')
      );
      const button = wrapper.find('[data-test="resend"]');
      expect(button.exists()).toBe(true);
      expect(button.attributes('disabled')).toBeUndefined();
      expect(wrapper.find('[data-test="form-warning"]').exists()).toBe(true);
    });
  });

  it('shows the mapped error when sign up fails', async () => {
    mocks.signUp.mockRejectedValue({ code: 'auth/email-already-in-use' });
    const wrapper = mountForm();
    await fillValid(wrapper);
    await wrapper.find('#terms').setValue(true);

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="form-error"]').text()).toBe(
      i18n.global.t('authErrors.emailInUse')
    );
    expect(wrapper.find('[data-test="form-success"]').exists()).toBe(false);
    expect(mocks.push).not.toHaveBeenCalled();
  });
});

describe('SignUpForm placeholder contrast', () => {
  const options = {
    global: { stubs: { Modal: true, 'router-link': { template: '<a><slot /></a>' } } },
  };

  it('inputs use accessible placeholder colours', () => {
    const count = 5;
    const inputs = mount(SignUpForm, options)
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

describe('SignUpForm after a language change', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    i18n.global.locale.value = 'en';
  });

  it('re-translates a visible sign-up error', async () => {
    mocks.signUp.mockRejectedValue({ code: 'auth/email-already-in-use' });
    const wrapper = mountForm();
    await fillValid(wrapper);
    await wrapper.find('#terms').setValue(true);
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    const english = wrapper.find('[data-test="form-error"]').text();

    i18n.global.locale.value = 'pl';
    await flushPromises();

    const polish = wrapper.find('[data-test="form-error"]').text();
    expect(polish).not.toBe(english);
    expect(polish).toBe(i18n.global.t('authErrors.emailInUse'));
  });

  it('re-translates the resend error and the terms validation message', async () => {
    mocks.signUp.mockResolvedValue({
      user: { uid: 'u1' },
      profileUpdated: true,
      verificationEmailSent: false,
    });
    mocks.resend.mockRejectedValue({ code: 'auth/too-many-requests' });
    const wrapper = mountForm();
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    const englishTerms = wrapper.find('[data-test="terms-error"]').text();

    i18n.global.locale.value = 'pl';
    await flushPromises();
    expect(wrapper.find('[data-test="terms-error"]').text()).not.toBe(englishTerms);
    expect(wrapper.find('[data-test="terms-error"]').text()).toBe(
      i18n.global.t('validations.termsAccepted')
    );

    i18n.global.locale.value = 'en';
    await fillValid(wrapper);
    await wrapper.find('#terms').setValue(true);
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    await wrapper.find('[data-test="resend"]').trigger('click');
    await flushPromises();
    const englishResend = wrapper.find('[data-test="resend-error"]').text();

    i18n.global.locale.value = 'pl';
    await flushPromises();

    expect(wrapper.find('[data-test="resend-error"]').text()).not.toBe(englishResend);
    expect(wrapper.find('[data-test="resend-error"]').text()).toBe(
      i18n.global.t('authErrors.tooManyRequests')
    );
  });
});
