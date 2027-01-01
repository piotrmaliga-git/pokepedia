import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import i18n from '@/common/translations/i18n';

const mocks = vi.hoisted(() => ({
  status: vi.fn(),
  send: vi.fn(),
  confirm: vi.fn(),
  dispose: vi.fn(),
  resend: vi.fn(),
}));
vi.mock('@/services/auth/mfa', () => ({
  getMfaStatus: mocks.status,
  createEnrollmentAttempt: () => ({
    send: mocks.send,
    confirm: mocks.confirm,
    dispose: mocks.dispose,
  }),
  resendMfaVerification: mocks.resend,
  isMfaExpired: (error: { code?: string }) => error?.code === 'auth/code-expired',
}));
vi.mock('@/services/auth/auth', () => ({
  getAuthErrorKey: (error: { code?: string }) =>
    error?.code === 'auth/requires-recent-login'
      ? 'authErrors.recentLogin'
      : error?.code === 'app/mfa-invalid-phone'
      ? 'authErrors.invalidPhone'
      : 'authErrors.generic',
}));
import AccountMfa from './AccountMfa.vue';

const user = { uid: 'one' } as never;
const create = () => mount(AccountMfa, { props: { user } });
const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => (resolve = done));
  return { promise, resolve };
};
beforeEach(() => {
  vi.resetAllMocks();
  mocks.status.mockResolvedValue({ emailVerified: true, phoneEnrolled: false });
  mocks.send.mockResolvedValue(undefined);
  mocks.confirm.mockResolvedValue(undefined);
});
afterEach(() => {
  i18n.global.locale.value = 'en';
});

describe('account MFA', () => {
  it('refreshes status and offers verification resend for an unverified email', async () => {
    mocks.status.mockResolvedValue({ emailVerified: false, phoneEnrolled: false });
    const wrapper = create();
    await flushPromises();
    expect(wrapper.text()).toContain('Not verified');
    expect(wrapper.text()).not.toContain('Set up SMS verification');
    await wrapper
      .findAll('button')
      .find(button => button.text().includes('Resend'))!
      .trigger('click');
    expect(mocks.resend).toHaveBeenCalledWith(user);
    expect(wrapper.text()).toContain('Verification email sent');
  });

  it('requires per-send consent, confirms and reloads status', async () => {
    const wrapper = create();
    await flushPromises();
    await wrapper
      .findAll('button')
      .find(button => button.text().includes('Set up'))!
      .trigger('click');
    await wrapper.get('#mfa-enrollment-phone').setValue('+15551234567');
    await wrapper.get('form').trigger('submit');
    expect(mocks.send).not.toHaveBeenCalled();
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper.get('form').trigger('submit');
    await flushPromises();
    expect(mocks.send).toHaveBeenLastCalledWith(
      '+15551234567',
      true,
      expect.any(HTMLElement),
      expect.any(Function)
    );
    expect((wrapper.get('input[type="checkbox"]').element as HTMLInputElement).checked).toBe(false);
    await wrapper.get('#mfa-enrollment-code').setValue('123456');
    mocks.status.mockResolvedValue({ emailVerified: true, phoneEnrolled: true });
    await wrapper.get('form').trigger('submit');
    await flushPromises();
    expect(mocks.confirm).toHaveBeenCalledWith('123456');
    expect(wrapper.text()).toContain('Phone factor enrolled');
    expect(mocks.dispose).toHaveBeenCalled();
  });

  it('suppresses late send after cancel and retranslates disclosure', async () => {
    const pending = deferred<void>();
    mocks.send.mockReturnValue(pending.promise);
    const wrapper = create();
    await flushPromises();
    await wrapper
      .findAll('button')
      .find(button => button.text().includes('Set up'))!
      .trigger('click');
    i18n.global.locale.value = 'pl';
    await flushPromises();
    expect(wrapper.text()).toContain('Numer telefonu jest przekazywany');
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper.get('form').trigger('submit');
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Anuluj')!
      .trigger('click');
    pending.resolve();
    await flushPromises();
    expect(wrapper.find('#mfa-enrollment-code').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Wysłano SMS');
    expect(mocks.dispose).toHaveBeenCalled();
  });

  it('shows recent-login failure without reporting enrollment', async () => {
    mocks.send.mockRejectedValue({ code: 'auth/requires-recent-login' });
    const wrapper = create();
    await flushPromises();
    await wrapper
      .findAll('button')
      .find(button => button.text().includes('Set up'))!
      .trigger('click');
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper.get('form').trigger('submit');
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toContain('Sign out and sign in again');
    expect(wrapper.find('#mfa-enrollment-code').exists()).toBe(false);
  });

  it('rechecks eligibility at enrollment entry and blocks stale verified state', async () => {
    const wrapper = create();
    await flushPromises();
    mocks.status.mockResolvedValue({ emailVerified: false, phoneEnrolled: false });
    await wrapper
      .findAll('button')
      .find(button => button.text().includes('Set up'))!
      .trigger('click');
    await flushPromises();
    expect(wrapper.find('form').exists()).toBe(false);
    expect(wrapper.text()).toContain('Not verified');
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it('disposes on unmount and never displays a late confirmation', async () => {
    const pending = deferred<void>();
    mocks.confirm.mockReturnValue(pending.promise);
    const wrapper = create();
    await flushPromises();
    await wrapper
      .findAll('button')
      .find(button => button.text().includes('Set up'))!
      .trigger('click');
    await flushPromises();
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper.get('form').trigger('submit');
    await flushPromises();
    await wrapper.get('#mfa-enrollment-code').setValue('123456');
    await wrapper.get('form').trigger('submit');
    wrapper.unmount();
    pending.resolve();
    await flushPromises();
    expect(mocks.dispose).toHaveBeenCalled();
    expect(mocks.status).toHaveBeenCalledTimes(2);
  });

  it('requires consent again for a resend', async () => {
    const wrapper = create();
    await flushPromises();
    await wrapper
      .findAll('button')
      .find(button => button.text().includes('Set up'))!
      .trigger('click');
    await flushPromises();
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper.get('form').trigger('submit');
    await flushPromises();
    await wrapper
      .findAll('button')
      .find(button => button.text() === 'Send SMS code')!
      .trigger('click');
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).toContain('Consent is required');
  });

  it('reconciles status when reopened after an abandoned enrollment completes', async () => {
    const pending = deferred<void>();
    mocks.confirm.mockReturnValue(pending.promise);
    const wrapper = create();
    await flushPromises();
    await wrapper
      .findAll('button')
      .find(button => button.text().includes('Set up'))!
      .trigger('click');
    await flushPromises();
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper.get('form').trigger('submit');
    await flushPromises();
    await wrapper.get('#mfa-enrollment-code').setValue('123456');
    await wrapper.get('form').trigger('submit');
    wrapper.unmount();
    mocks.status.mockResolvedValue({ emailVerified: true, phoneEnrolled: true });
    pending.resolve();
    const reopened = create();
    await flushPromises();
    expect(reopened.text()).toContain('Phone factor enrolled');
    expect(reopened.text()).not.toContain('Set up SMS verification');
  });

  it('reports a verification-email resend failure without opening enrollment', async () => {
    mocks.status.mockResolvedValue({ emailVerified: false, phoneEnrolled: false });
    mocks.resend.mockRejectedValue({ code: 'auth/too-many-requests' });
    const wrapper = create();
    await flushPromises();
    await wrapper
      .findAll('button')
      .find(button => button.text().includes('Resend'))!
      .trigger('click');
    await flushPromises();
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(wrapper.find('form').exists()).toBe(false);
  });

  it('does not assume eligibility when the status reload fails', async () => {
    mocks.status.mockRejectedValue({ code: 'auth/network-request-failed' });
    const wrapper = create();
    await flushPromises();
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(wrapper.find('form').exists()).toBe(false);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it('shows a malformed-number error and focuses the rendered verifier', async () => {
    const focus = vi.fn();
    mocks.send.mockImplementation(async (_phone, _consent, _container, ready) => {
      ready();
      throw { code: 'app/mfa-invalid-phone' };
    });
    const wrapper = create();
    await flushPromises();
    await wrapper
      .findAll('button')
      .find(button => button.text().includes('Set up'))!
      .trigger('click');
    await flushPromises();
    const target = wrapper.get('[aria-label="reCAPTCHA verification"]').element;
    vi.spyOn(target, 'querySelector').mockReturnValue({ focus } as unknown as Element);
    await wrapper.get('input[type="checkbox"]').setValue(true);
    await wrapper.get('form').trigger('submit');
    await flushPromises();
    expect(focus).toHaveBeenCalledTimes(1);
    expect(wrapper.get('[role="alert"]').text()).toContain('E.164');
    expect(wrapper.find('#mfa-enrollment-code').exists()).toBe(false);
  });
});
