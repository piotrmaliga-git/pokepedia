import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { reactive, ref } from 'vue';
import FloatingControls from './FloatingControls.vue';

const user = ref<{ uid: string } | null>(null);
const isReady = ref(true);
const route = reactive({ name: 'home', fullPath: '/' });
vi.mock('@/composables/useAuth/useAuth', () => ({
  useAuth: () => ({ user, isReady }),
}));
vi.mock('vue-router', () => ({ useRoute: () => route }));
vi.mock('@vueuse/core', () => ({ useWindowScroll: () => ({ y: ref(0) }) }));
vi.mock('@iconify/vue', () => ({ Icon: { template: '<i />' } }));
enableAutoUnmount(afterEach);

const render = () =>
  mount(FloatingControls, {
    global: {
      stubs: {
        teleport: true,
        'router-link': { props: ['to'], template: '<a :href="to"><slot /></a>' },
        SavedPokemonCollection: {
          props: ['compact'],
          template: '<div data-test="collection">Saved Pokemon</div>',
        },
      },
    },
  });

describe('FloatingControls', () => {
  beforeEach(() => {
    user.value = null;
    isReady.value = true;
    route.name = 'home';
    route.fullPath = '/';
  });

  it('keeps Pokédex visible at the top and opens a sign-in prompt without navigating', async () => {
    const wrapper = render();
    const toggle = wrapper.get('[data-test="pokedex-toggle"]');
    expect(toggle.isVisible()).toBe(true);
    expect(wrapper.get('[data-test="scroll-to-top"]').attributes('style')).toContain(
      'display: none'
    );
    await toggle.trigger('click');
    expect(wrapper.get('[role="dialog"]').text()).toContain('Sign in to save Pokemon');
    expect(wrapper.get('[role="dialog"] a').attributes('href')).toBe('/signin');
    expect(toggle.attributes('aria-expanded')).toBe('true');
    expect(route.fullPath).toBe('/');
  });

  it('shows collection management for a signed-in user and removes it immediately on sign out', async () => {
    user.value = { uid: 'ash' };
    const wrapper = render();
    await wrapper.get('[data-test="pokedex-toggle"]').trigger('click');
    expect(wrapper.find('[data-test="collection"]').exists()).toBe(true);

    user.value = null;
    await flushPromises();
    expect(wrapper.find('[data-test="collection"]').exists()).toBe(false);
    expect(wrapper.get('[role="dialog"]').text()).toContain('Sign in to save Pokemon');
  });

  it('closes when the route changes', async () => {
    const wrapper = render();
    await wrapper.get('[data-test="pokedex-toggle"]').trigger('click');
    route.name = 'signin';
    route.fullPath = '/signin';
    await flushPromises();
    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);
    expect(wrapper.find('[data-test="pokedex-toggle"]').exists()).toBe(false);
  });

  it.each(['signin', 'signup', 'forgotpassword', 'NotFound'])(
    'hides the Pokédex button on %s while retaining scroll-to-top',
    name => {
      route.name = name;
      const wrapper = render();
      expect(wrapper.find('[data-test="pokedex-toggle"]').exists()).toBe(false);
      expect(wrapper.find('[data-test="scroll-to-top"]').exists()).toBe(true);
    }
  );

  it('keeps the button available when navigating between home page sections', async () => {
    const wrapper = render();
    route.fullPath = '/#pokedex';
    await flushPromises();
    expect(wrapper.find('[data-test="pokedex-toggle"]').exists()).toBe(true);
  });
});
