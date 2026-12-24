import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { ref } from 'vue';
import Pokedex from './Pokedex.vue';

const mocks = vi.hoisted(() => ({
  subscribe: vi.fn(),
  write: vi.fn(),
}));
vi.mock('@/services/savedPokemon/savedPokemon', () => ({
  subscribeSavedPokemon: mocks.subscribe,
  setPokemonSaved: mocks.write,
}));

const user = ref<{ uid: string } | null>(null);
const ready = ref(true);
vi.mock('@/composables/useAuth/useAuth', () => ({
  useAuth: () => ({ user, isReady: ready }),
}));

vi.mock('@/services/pokeapi/pokeapi', () => ({
  fetchPokemonIndex: () => Promise.resolve([{ id: 1, name: 'Bulbasaur', slug: 'bulbasaur' }]),
  fetchPokemonTypeMap: () => Promise.resolve(new Map()),
  fetchPokemonDetails: vi.fn(),
}));

type Listener = {
  uid: string;
  update: (ids: Set<number>) => void;
  error: () => void;
  unsubscribe: ReturnType<typeof vi.fn>;
};

describe('saved Pokemon in the Pokedex', () => {
  let listeners: Listener[];
  let wrapper: ReturnType<typeof mount>;

  beforeEach(() => {
    user.value = null;
    ready.value = true;
    listeners = [];
    mocks.subscribe.mockReset().mockImplementation((uid, update, error) => {
      const unsubscribe = vi.fn();
      listeners.push({ uid, update, error, unsubscribe });
      return unsubscribe;
    });
    mocks.write.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => wrapper?.unmount());

  it('loads, saves and removes for the signed-in user and locks pending writes', async () => {
    user.value = { uid: 'alice' };
    wrapper = mount(Pokedex);
    await flushPromises();
    const button = () => wrapper.get('li button[aria-pressed]');
    expect(button().attributes('disabled')).toBeDefined();
    expect(listeners[0].uid).toBe('alice');
    listeners[0].update(new Set());
    await flushPromises();

    let finishWrite: () => void = () => {};
    mocks.write.mockReturnValueOnce(new Promise<void>(resolve => (finishWrite = resolve)));
    await button().trigger('click');
    expect(mocks.write).toHaveBeenCalledWith('alice', 1, true);
    expect(button().attributes('disabled')).toBeDefined();
    listeners[0].update(new Set([1]));
    finishWrite();
    await flushPromises();
    expect(button().attributes('aria-pressed')).toBe('true');
    expect(wrapper.text()).toContain('Added Bulbasaur');
    await button().trigger('click');
    expect(mocks.write).toHaveBeenLastCalledWith('alice', 1, false);
    listeners[0].update(new Set());
    await flushPromises();
    expect(button().attributes('aria-pressed')).toBe('false');
    expect(wrapper.text()).toContain('Removed Bulbasaur');
  });

  it('clears private state immediately on account changes and ignores stale callbacks and writes', async () => {
    user.value = { uid: 'alice' };
    wrapper = mount(Pokedex);
    await flushPromises();
    listeners[0].update(new Set([1]));
    await flushPromises();
    let rejectWrite: (error: Error) => void = () => {};
    mocks.write.mockReturnValueOnce(
      new Promise<void>((_resolve, reject) => (rejectWrite = reject))
    );
    await wrapper.get('li button[aria-pressed]').trigger('click');

    user.value = { uid: 'bob' };
    expect(listeners[0].unsubscribe).toHaveBeenCalledOnce();
    expect(listeners[1].uid).toBe('bob');
    listeners[0].update(new Set([1]));
    rejectWrite(new Error('late'));
    await flushPromises();
    expect(wrapper.get('li button[aria-pressed]').attributes('aria-pressed')).toBe('false');
    expect(wrapper.get('li button[aria-pressed]').attributes('disabled')).toBeDefined();
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    listeners[1].update(new Set());
    await flushPromises();
    expect(wrapper.get('li button[aria-pressed]').attributes('disabled')).toBeUndefined();
    user.value = null;
    await flushPromises();
    expect(listeners[1].unsubscribe).toHaveBeenCalledOnce();
    expect(wrapper.find('li button[aria-pressed]').exists()).toBe(false);
  });

  it('shows load and write errors, and retries a failed subscription', async () => {
    user.value = { uid: 'alice' };
    wrapper = mount(Pokedex);
    await flushPromises();
    listeners[0].error();
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toContain('Could not load');
    await wrapper.get('[role="alert"] button').trigger('click');
    expect(listeners[0].unsubscribe).toHaveBeenCalledOnce();
    listeners[1].update(new Set());
    await flushPromises();
    mocks.write.mockRejectedValueOnce(new Error('denied'));
    await wrapper.get('li button[aria-pressed]').trigger('click');
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toContain('Could not update');
    expect(wrapper.get('li button[aria-pressed]').attributes('disabled')).toBeUndefined();
    wrapper.unmount();
    expect(listeners[1].unsubscribe).toHaveBeenCalledOnce();
  });

  it('does not announce a completed write from a previous account', async () => {
    user.value = { uid: 'alice' };
    wrapper = mount(Pokedex);
    await flushPromises();
    listeners[0].update(new Set());
    await flushPromises();
    let finish: () => void = () => {};
    mocks.write.mockReturnValueOnce(new Promise<void>(resolve => (finish = resolve)));
    await wrapper.get('li button[aria-pressed]').trigger('click');
    user.value = { uid: 'bob' };
    finish();
    listeners[1].update(new Set());
    await flushPromises();
    expect(wrapper.text()).not.toContain('Added Bulbasaur');
  });
});
