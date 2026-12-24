import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { ref } from 'vue';
import MyPokedex from './MyPokedex.vue';
import SavedPokemonCollection from '@/components/SavedPokemonCollection/SavedPokemonCollection.vue';

const mocks = vi.hoisted(() => ({
  subscribe: vi.fn(),
  write: vi.fn(),
  fetchIndex: vi.fn(),
  replace: vi.fn(),
}));

vi.mock('@/services/savedPokemon/savedPokemon', () => ({
  subscribeSavedPokemon: mocks.subscribe,
  setPokemonSaved: mocks.write,
}));
vi.mock('@/services/pokeapi/pokeapi', () => ({ fetchPokemonIndex: mocks.fetchIndex }));
vi.mock('vue-router', () => ({ useRouter: () => ({ replace: mocks.replace }) }));

const user = ref<{ uid: string } | null>(null);
const ready = ref(true);
vi.mock('@/composables/useAuth/useAuth', () => ({
  useAuth: () => ({ user, isReady: ready }),
}));

type Listener = {
  uid: string;
  update: (ids: Set<number>) => void;
  error: () => void;
  unsubscribe: ReturnType<typeof vi.fn>;
};

describe('My Pokédex', () => {
  let listeners: Listener[];
  let wrapper: ReturnType<typeof mount>;

  beforeEach(() => {
    user.value = { uid: 'alice' };
    ready.value = true;
    listeners = [];
    mocks.subscribe.mockReset().mockImplementation((uid, update, error) => {
      const unsubscribe = vi.fn();
      listeners.push({ uid, update, error, unsubscribe });
      return unsubscribe;
    });
    mocks.write.mockReset().mockResolvedValue(undefined);
    mocks.fetchIndex.mockReset().mockResolvedValue([
      { id: 1, name: 'Bulbasaur', slug: 'bulbasaur' },
      { id: 25, name: 'Pikachu', slug: 'pikachu' },
    ]);
    mocks.replace.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => wrapper?.unmount());

  const render = (compact = false) => {
    wrapper = mount(compact ? SavedPokemonCollection : MyPokedex, {
      props: compact ? { compact: true } : {},
      global: { stubs: { 'router-link': { template: '<a><slot /></a>' } } },
    });
    return wrapper;
  };

  it('shows loading and empty states without requesting Pokemon names for an empty collection', async () => {
    render();
    expect(wrapper.get('[role="status"]').text()).toContain('Loading saved');
    listeners[0].update(new Set());
    await flushPromises();
    expect(wrapper.text()).toContain("You haven't saved any Pokemon yet");
    expect(mocks.fetchIndex).not.toHaveBeenCalled();
  });

  it('shows saved Pokemon in order and removes one while preventing duplicate writes', async () => {
    render();
    listeners[0].update(new Set([25, 1]));
    await flushPromises();
    expect(wrapper.findAll('li h2').map(node => node.text())).toEqual(['Bulbasaur', 'Pikachu']);
    let finish: () => void = () => {};
    mocks.write.mockReturnValueOnce(new Promise<void>(resolve => (finish = resolve)));
    await wrapper.get('button[aria-label="Remove Bulbasaur from saved Pokemon"]').trigger('click');
    expect(mocks.write).toHaveBeenCalledWith('alice', 1, false);
    expect(
      wrapper.get('button[aria-label="Remove Bulbasaur from saved Pokemon"]').attributes('disabled')
    ).toBeDefined();
    listeners[0].update(new Set([25]));
    finish();
    await flushPromises();
    expect(wrapper.findAll('li h2').map(node => node.text())).toEqual(['Pikachu']);
  });

  it('clears the previous account immediately and ignores stale callbacks', async () => {
    render();
    listeners[0].update(new Set([1]));
    await flushPromises();
    user.value = { uid: 'bob' };
    listeners[0].update(new Set([25]));
    await flushPromises();
    expect(listeners[0].unsubscribe).toHaveBeenCalledOnce();
    expect(wrapper.findAll('li')).toHaveLength(0);
    expect(listeners[1].uid).toBe('bob');
    listeners[1].update(new Set([25]));
    await flushPromises();
    expect(wrapper.findAll('li h2').map(node => node.text())).toEqual(['Pikachu']);
    user.value = null;
    await flushPromises();
    expect(wrapper.findAll('li')).toHaveLength(0);
    expect(mocks.replace).toHaveBeenCalledWith({
      name: 'signin',
      query: { redirect: '/my-pokedex' },
    });
  });

  it('reports subscription and write errors and retries the subscription', async () => {
    render();
    listeners[0].error();
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toContain('Could not load');
    await wrapper.get('[role="alert"] button').trigger('click');
    expect(listeners[0].unsubscribe).toHaveBeenCalledOnce();
    listeners[1].update(new Set([1]));
    await flushPromises();
    mocks.write.mockRejectedValueOnce(new Error('offline'));
    await wrapper.get('li button').trigger('click');
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toContain('Could not update');
    expect(wrapper.get('li button').attributes('disabled')).toBeUndefined();
  });

  it('keeps saved IDs removable when Pokemon names fail to load and retries', async () => {
    mocks.fetchIndex.mockRejectedValueOnce(new Error('offline'));
    render();
    listeners[0].update(new Set([1, 9999]));
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toContain('names could not be loaded');
    expect(wrapper.findAll('li h2').map(node => node.text())).toEqual([
      'Pokemon #0001',
      'Pokemon #9999',
    ]);
    await wrapper.get('[role="alert"] button').trigger('click');
    await flushPromises();
    expect(wrapper.findAll('li h2').map(node => node.text())).toEqual([
      'Bulbasaur',
      'Pokemon #9999',
    ]);
  });

  it('announces removal even when the last saved Pokemon is removed', async () => {
    render();
    listeners[0].update(new Set([1]));
    await flushPromises();
    await wrapper.get('li button').trigger('click');
    listeners[0].update(new Set());
    await flushPromises();
    expect(wrapper.text()).toContain("You haven't saved any Pokemon yet");
    expect(wrapper.text()).toContain('Removed Bulbasaur from your Pokédex');
  });

  it('supports removing saved Pokemon in the panel without adding another main landmark or redirecting on sign out', async () => {
    render(true);
    listeners[0].update(new Set([25]));
    await flushPromises();
    expect(wrapper.find('main').exists()).toBe(false);
    expect(wrapper.find('#main-content').exists()).toBe(false);
    await wrapper.get('li button').trigger('click');
    expect(mocks.write).toHaveBeenCalledWith('alice', 25, false);

    user.value = null;
    await flushPromises();
    expect(mocks.replace).not.toHaveBeenCalled();
    expect(wrapper.findAll('li')).toHaveLength(0);
  });
});
