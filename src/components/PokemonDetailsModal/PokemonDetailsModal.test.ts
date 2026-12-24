import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

import Pokedex from '@/components/Pokedex/Pokedex.vue';
import {
  clearPokemonCache,
  clearPokemonIndexCache,
  clearPokemonTypeMapCache,
} from '@/services/pokeapi/pokeapi';

const indexBody = {
  results: [{ name: 'bulbasaur', url: 'https://pokeapi.co/api/v2/pokemon-species/1/' }],
};
const typeBody = { pokemon: [] };
const pokemonBody = {
  id: 1,
  name: 'bulbasaur',
  height: 7,
  weight: 69,
  types: [{ slot: 1, type: { name: 'grass' } }],
  abilities: [{ slot: 1, is_hidden: false, ability: { name: 'overgrow' } }],
  stats: [{ base_stat: 45, stat: { name: 'hp' } }],
  sprites: { other: { 'official-artwork': { front_default: 'https://img/1.png' } } },
};
const speciesBody = {
  genera: [{ genus: 'Seed Pokemon', language: { name: 'en' } }],
  flavor_text_entries: [{ flavor_text: 'A strange\fseed.', language: { name: 'en' } }],
};

const ok = (body: unknown) => ({ ok: true, status: 200, json: () => Promise.resolve(body) });
const failure = { ok: false, status: 500, json: () => Promise.resolve({}) };

describe('Pokemon details modal', () => {
  const fetchMock = vi.fn();
  let wrapper: ReturnType<typeof mount>;

  const route = (details: (url: string) => unknown) =>
    fetchMock.mockImplementation((url: string) => {
      if (url.includes('/pokemon-species?')) {
        return Promise.resolve(ok(indexBody));
      }
      if (url.includes('/type/')) {
        return Promise.resolve(ok(typeBody));
      }
      return details(url);
    });
  const detailsOk = (url: string) =>
    Promise.resolve(ok(url.includes('/pokemon-species/') ? speciesBody : pokemonBody));

  const dialog = () => document.body.querySelector<HTMLElement>('[role="dialog"]');
  const cardButton = () => wrapper.get('button[aria-label="Show details for Bulbasaur"]');

  const mountList = async () => {
    wrapper = mount(Pokedex, { attachTo: document.body });
    await flushPromises();
  };

  beforeEach(() => {
    clearPokemonCache();
    clearPokemonIndexCache();
    clearPokemonTypeMapCache();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    wrapper.unmount();
    vi.unstubAllGlobals();
    document.body.style.overflow = '';
  });

  it('opens a labelled dialog that shows loading and then the details', async () => {
    route(detailsOk);
    await mountList();

    await cardButton().trigger('click');

    const modal = dialog();
    expect(modal).not.toBeNull();
    expect(modal?.getAttribute('aria-modal')).toBe('true');
    expect(
      document.getElementById(modal?.getAttribute('aria-labelledby') ?? '')?.textContent
    ).toContain('Bulbasaur');
    expect(modal?.querySelector('[role="status"]')?.textContent).toContain('Loading details…');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.activeElement?.textContent).toContain('Close details');

    await flushPromises();

    expect(modal?.querySelector('[role="status"]')).toBeNull();
    expect(modal?.textContent).toContain('Seed Pokemon');
    expect(modal?.textContent).toContain('A strange seed.');
    expect(modal?.textContent).toContain('0.7 m');
    expect(modal?.textContent).toContain('6.9 kg');
    expect(modal?.textContent).not.toContain('Data from PokeAPI');
    expect(modal?.querySelector('a[href="https://pokeapi.co"]')).toBeNull();
  });

  it('shows an error with a retry that refetches', async () => {
    route(() => Promise.resolve(failure));
    await mountList();

    await cardButton().trigger('click');
    await flushPromises();

    expect(dialog()?.querySelector('[role="alert"]')).not.toBeNull();
    const calls = fetchMock.mock.calls.length;

    route(detailsOk);
    const retry = Array.from(dialog()?.querySelectorAll('button') ?? []).find(
      button => button.textContent?.trim() === 'Try again'
    );
    retry?.click();
    await flushPromises();

    expect(fetchMock.mock.calls.length).toBeGreaterThan(calls);
    expect(dialog()?.querySelector('[role="alert"]')).toBeNull();
    expect(dialog()?.textContent).toContain('Seed Pokemon');
  });

  it('closes on Escape, restores scroll and returns focus to the card', async () => {
    route(() => new Promise(() => {}));
    await mountList();
    const trigger = cardButton();

    await trigger.trigger('click');
    expect(dialog()).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();

    expect(dialog()).toBeNull();
    expect(document.body.style.overflow).toBe('');
    expect(document.activeElement).toBe(trigger.element);
  });
});
