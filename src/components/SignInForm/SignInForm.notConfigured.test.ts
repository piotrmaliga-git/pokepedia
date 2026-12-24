import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';

vi.mock('@/services/firebase/firebase', () => ({
  isFirebaseConfigured: false,
  FirebaseNotConfiguredError: class extends Error {},
}));

vi.mock('@/services/auth/auth', () => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
  sendPasswordReset: vi.fn(),
  getErrorMessage: () => 'Authentication is not configured.',
}));

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useRoute: () => ({ query: {} }),
}));

import SignInForm from './SignInForm.vue';

const global = { stubs: { Modal: true, 'router-link': { template: '<a><slot /></a>' } } };

describe('SignInForm without Firebase configuration', () => {
  it('shows the configuration notice and disables submit', () => {
    const wrapper = mount(SignInForm, { global });

    expect(wrapper.find('[data-test="config-notice"]').text()).toContain('not configured');
    expect(wrapper.find('[data-test="submit"]').attributes('disabled')).toBeDefined();
  });
});
