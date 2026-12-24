import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

const mocks = vi.hoisted(() => ({
  sendPasswordReset: vi.fn(),
}));

vi.mock('@/services/firebase/firebase', () => ({
  isFirebaseConfigured: true,
  FirebaseNotConfiguredError: class extends Error {},
}));

vi.mock('@/services/auth/auth', () => ({
  sendPasswordReset: mocks.sendPasswordReset,
  getErrorMessage: (error: { code?: string }) => `mapped:${error?.code}`,
  getAuthErrorKey: (error: { code?: string }) =>
    `authErrors.${
      ({ 'auth/user-not-found': 'userNotFound' } as Record<string, string>)[error?.code ?? ''] ??
      'generic'
    }`,
}));

import i18n from '@/common/translations/i18n';
import ForgotPasswordForm from './ForgotPasswordForm.vue';

const mountForm = () =>
  mount(ForgotPasswordForm, {
    global: { stubs: { 'router-link': { template: '<a><slot /></a>' } } },
  });

describe('ForgotPasswordForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.sendPasswordReset.mockResolvedValue(undefined);
  });

  it('only asks for an email', () => {
    const wrapper = mountForm();

    expect(wrapper.findAll('input').length).toBe(1);
    expect(wrapper.find('#email').exists()).toBe(true);
  });

  it('shows an error for an empty or invalid email and does not call the service', async () => {
    const wrapper = mountForm();

    await wrapper.find('form').trigger('submit');
    await flushPromises();
    expect(wrapper.find('[data-test="email-error"]').exists()).toBe(true);

    await wrapper.find('#email').setValue('nope');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="email-error"]').exists()).toBe(true);
    expect(mocks.sendPasswordReset).not.toHaveBeenCalled();
  });

  it('requests a reset email and shows a success message', async () => {
    const wrapper = mountForm();
    await wrapper.find('#email').setValue('ash@pallet.town');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(mocks.sendPasswordReset).toHaveBeenCalledWith('ash@pallet.town');
    expect(wrapper.find('[data-test="form-success"]').exists()).toBe(true);
    expect(wrapper.find('[data-test="form-error"]').exists()).toBe(false);
  });

  it('shows the mapped error when the request fails', async () => {
    mocks.sendPasswordReset.mockRejectedValue({ code: 'auth/user-not-found' });
    const wrapper = mountForm();
    await wrapper.find('#email').setValue('ash@pallet.town');

    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.find('[data-test="form-error"]').text()).toBe(
      i18n.global.t('authErrors.userNotFound')
    );
    expect(wrapper.find('[data-test="form-success"]').exists()).toBe(false);
  });
});

describe('ForgotPasswordForm placeholder contrast', () => {
  const options = {
    global: { stubs: { Modal: true, 'router-link': { template: '<a><slot /></a>' } } },
  };

  it('inputs use accessible placeholder colours', () => {
    const count = 1;
    const inputs = mount(ForgotPasswordForm, options)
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

describe('ForgotPasswordForm after a language change', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    i18n.global.locale.value = 'en';
  });

  it('re-translates the success notice and keeps the email', async () => {
    mocks.sendPasswordReset.mockResolvedValue(undefined);
    const wrapper = mountForm();
    await wrapper.find('#email').setValue('ash@pallet.town');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    i18n.global.locale.value = 'pl';
    await flushPromises();

    expect(wrapper.find('[data-test="form-success"]').text()).toBe(
      i18n.global.t('auth.forgotPassword.success', { email: 'ash@pallet.town' })
    );
    expect(wrapper.find('[data-test="form-success"]').text()).toContain('ash@pallet.town');
    expect(wrapper.find('[data-test="form-success"]').text()).toContain('Jeśli istnieje konto');
  });

  it('re-translates a visible error', async () => {
    mocks.sendPasswordReset.mockRejectedValue({ code: 'auth/user-not-found' });
    const wrapper = mountForm();
    await wrapper.find('#email').setValue('ash@pallet.town');
    await wrapper.find('form').trigger('submit');
    await flushPromises();
    const english = wrapper.find('[data-test="form-error"]').text();

    i18n.global.locale.value = 'pl';
    await flushPromises();

    const polish = wrapper.find('[data-test="form-error"]').text();
    expect(polish).not.toBe(english);
    expect(polish).toBe(i18n.global.t('authErrors.userNotFound'));
  });
});
