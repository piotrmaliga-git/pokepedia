import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';

enableAutoUnmount(afterEach);

const mocks = vi.hoisted(() => ({
  signOut: vi.fn(),
  push: vi.fn(),
  user: { value: null as unknown },
  route: { fullPath: '/' },
}));

vi.mock('@/composables/useAuth/useAuth', async () => {
  const { computed, shallowRef } = await import('vue');
  const user = shallowRef<unknown>(null);
  mocks.user = user;

  return {
    useAuth: () => ({ user, isAuthenticated: computed(() => user.value !== null) }),
  };
});

vi.mock('@/services/auth/auth', () => ({
  signOut: mocks.signOut,
  getAuthErrorKey: () => 'authErrors.network',
}));

vi.mock('@/services/auth/mfa', () => ({
  getMfaStatus: vi.fn().mockResolvedValue({ emailVerified: true, phoneEnrolled: false }),
  isMfaExpired: () => false,
}));

vi.mock('vue-router', async () => {
  const { reactive } = await import('vue');
  const route = reactive({ fullPath: '/' });
  mocks.route = route;

  return {
    useRouter: () => ({ push: mocks.push }),
    useRoute: () => route,
  };
});

vi.mock('flowbite', () => ({ initFlowbite: vi.fn() }));
vi.mock('@iconify/vue', () => ({ Icon: { template: '<i />' } }));
vi.mock('@/components/LangToggleButton/LangToggleButton.vue', () => ({
  default: { template: '<div />' },
}));
vi.mock('@/components/ThemeToggleButton/ThemeToggleButton.vue', () => ({
  default: { template: '<div />' },
}));

import Navbar from './Navbar.vue';
import NavbarLinks from '@/components/NavbarLinks/NavbarLinks.vue';
import i18n from '@/common/translations/i18n';
import { initFlowbite } from 'flowbite';

const mountNavbar = () =>
  mount(Navbar, {
    global: {
      stubs: {
        'router-link': { template: '<a><slot /></a>' },
      },
    },
  });

const mountLinks = () =>
  mount(NavbarLinks, {
    global: {
      stubs: { 'router-link': { template: '<a><slot /></a>' } },
    },
  });

describe('Navbar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.user.value = null;
    mocks.signOut.mockResolvedValue(undefined);
  });

  it('shows sign in and sign up when signed out', () => {
    const wrapper = mountNavbar();

    expect(wrapper.text()).toContain('Sign In');
    expect(wrapper.text()).toContain('Sign Up');
    expect(wrapper.find('[data-test="signout"]').exists()).toBe(false);
  });

  it('shows the display name when signed in', () => {
    mocks.user.value = { displayName: 'Ash Ketchum', email: 'ash@pallet.town' };
    const wrapper = mountNavbar();

    expect(wrapper.find('[data-test="user-name"]').text()).toBe('Ash Ketchum');
    expect(wrapper.find('[data-test="signout"]').exists()).toBe(true);
    expect(wrapper.text()).not.toContain('Sign Up');
  });

  it('falls back to the email when there is no display name', () => {
    mocks.user.value = { displayName: null, email: 'ash@pallet.town' };
    const wrapper = mountNavbar();

    expect(wrapper.find('[data-test="user-name"]').text()).toBe('ash@pallet.town');
    expect(wrapper.find('[data-test="signout"]').exists()).toBe(true);
  });

  it('signs out, navigates to /signin and shows the signed-out state', async () => {
    mocks.user.value = { displayName: null, email: 'ash@pallet.town' };
    mocks.signOut.mockImplementation(async () => {
      mocks.user.value = null;
    });
    const wrapper = mountNavbar();

    await wrapper.find('[data-test="signout"]').trigger('click');
    await flushPromises();

    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    expect(mocks.push).toHaveBeenCalledWith('/signin');
    expect(wrapper.find('[data-test="signout"]').exists()).toBe(false);
    expect(wrapper.text()).toContain('Sign In');
  });

  it('does not navigate when sign out fails', async () => {
    mocks.user.value = { displayName: 'Ash', email: 'ash@pallet.town' };
    mocks.signOut.mockRejectedValue({ code: 'auth/network-request-failed' });
    const wrapper = mountNavbar();

    await wrapper.find('[data-test="signout"]').trigger('click');
    await flushPromises();

    expect(mocks.push).not.toHaveBeenCalled();
    expect(wrapper.find('[data-test="signout"]').exists()).toBe(true);
    expect(wrapper.get('[role="alert"]').text()).toContain('Network error');
  });

  it('opens account details from the avatar and closes on Escape', async () => {
    mocks.user.value = {
      uid: 'ash',
      displayName: 'Ash Ketchum',
      email: 'ash@pallet.town',
      emailVerified: true,
    };
    const wrapper = mountNavbar();
    document.body.appendChild(wrapper.element);
    const avatar = wrapper.get('[data-test="user-avatar"]');
    (avatar.element as HTMLButtonElement).focus();
    expect(avatar.text()).toContain('AK');
    expect(wrapper.get('[data-test="signout"]').classes()).not.toContain('hidden');

    await avatar.trigger('click');
    await flushPromises();
    const panel = document.getElementById('account-panel');
    expect(panel?.textContent).toContain('Ash Ketchum');
    expect(panel?.textContent).toContain('ash@pallet.town');
    expect(panel?.textContent).toContain('Verified');
    expect(avatar.attributes('aria-expanded')).toBe('true');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(document.getElementById('account-panel')).toBeNull();
    expect(document.activeElement).toBe(avatar.element);
  });

  it('uses the profile image with an initials fallback and clears account data on sign out', async () => {
    mocks.user.value = {
      uid: 'ash',
      displayName: 'Ash Ketchum',
      email: 'ash@pallet.town',
      photoURL: 'https://example.com/avatar.png',
    };
    const wrapper = mountNavbar();
    const avatar = wrapper.get('[data-test="user-avatar"]');
    expect(avatar.get('img').attributes('src')).toBe('https://example.com/avatar.png');
    await avatar.get('img').trigger('error');
    expect(avatar.find('img').exists()).toBe(false);
    expect(avatar.text()).toContain('AK');
    await avatar.trigger('click');

    mocks.user.value = null;
    await flushPromises();
    expect(document.getElementById('account-panel')).toBeNull();
    expect(wrapper.find('[data-test="user-avatar"]').exists()).toBe(false);
  });
});

describe('NavbarLinks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.user.value = null;
    mocks.signOut.mockResolvedValue(undefined);
  });

  it('shows sign in/up links when signed out', () => {
    const wrapper = mountLinks();

    expect(wrapper.text()).toContain('Sign In');
    expect(wrapper.find('[data-test="signout-mobile"]').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('My Pokédex');
  });

  it('shows sign out for an email-only user and uses the shared sign out', async () => {
    mocks.user.value = { displayName: null, email: 'ash@pallet.town' };
    const wrapper = mountLinks();

    expect(wrapper.text()).not.toContain('My Pokédex');
    await wrapper.find('[data-test="signout-mobile"]').trigger('click');
    await flushPromises();

    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    expect(mocks.push).toHaveBeenCalledWith('/signin');
  });
});

describe('Navbar mobile menu', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.user.value = null;
    mocks.route.fullPath = '/';
  });

  afterEach(() => {
    i18n.global.locale.value = 'en';
  });

  const toggle = (wrapper: ReturnType<typeof mountNavbar>) =>
    wrapper.find('[data-test="menu-toggle"]');
  const menu = (wrapper: ReturnType<typeof mountNavbar>) =>
    wrapper.find('[data-test="mobile-menu"]');

  it('starts collapsed and points the toggle at the menu', () => {
    const wrapper = mountNavbar();

    expect(toggle(wrapper).attributes('aria-expanded')).toBe('false');
    expect(toggle(wrapper).attributes('aria-controls')).toBe(menu(wrapper).attributes('id'));
    expect(toggle(wrapper).attributes('data-collapse-toggle')).toBeUndefined();
    expect(menu(wrapper).classes()).toContain('hidden');
    expect(menu(wrapper).classes()).toContain('xl:flex');
    expect(toggle(wrapper).text()).toBe('Open main menu');
  });

  it('opens on click and switches the label to close', async () => {
    const wrapper = mountNavbar();

    await toggle(wrapper).trigger('click');

    expect(toggle(wrapper).attributes('aria-expanded')).toBe('true');
    expect(menu(wrapper).classes()).not.toContain('hidden');
    expect(toggle(wrapper).text()).toBe('Close main menu');

    i18n.global.locale.value = 'pl';
    await wrapper.vm.$nextTick();
    expect(toggle(wrapper).text()).toBe('Zamknij menu');

    await toggle(wrapper).trigger('click');
    expect(toggle(wrapper).attributes('aria-expanded')).toBe('false');
    expect(toggle(wrapper).text()).toBe('Otwórz menu główne');
  });

  it('closes on Escape and returns focus to the toggle', async () => {
    const wrapper = mountNavbar();
    document.body.appendChild(wrapper.element);
    await toggle(wrapper).trigger('click');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await wrapper.vm.$nextTick();

    expect(toggle(wrapper).attributes('aria-expanded')).toBe('false');
    expect(menu(wrapper).classes()).toContain('hidden');
    expect(document.activeElement).toBe(toggle(wrapper).element);
    wrapper.unmount();
  });

  it('closes when a navigation link is clicked', async () => {
    const wrapper = mountNavbar();
    await toggle(wrapper).trigger('click');

    await menu(wrapper).find('a[href="#about"]').trigger('click');

    expect(toggle(wrapper).attributes('aria-expanded')).toBe('false');
    expect(menu(wrapper).classes()).toContain('hidden');
  });

  it('closes when the route changes', async () => {
    const wrapper = mountNavbar();
    await toggle(wrapper).trigger('click');

    mocks.route.fullPath = '/signin';
    await flushPromises();

    expect(toggle(wrapper).attributes('aria-expanded')).toBe('false');
  });

  it('does not initialise Flowbite', () => {
    mountNavbar();

    expect(initFlowbite).not.toHaveBeenCalled();
  });
});
