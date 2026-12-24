import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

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

    expect(wrapper.text()).toContain('My Pokédex');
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
