import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

import Pokedex from '@components/Pokedex/Pokedex.vue';
import i18n from '@/i18n';
import { clearPokemonIndexCache, clearPokemonTypeMapCache } from '@/services/pokeapi';

const NAMES: Record<number, string> = {
  1: 'Bulbasaur',
  4: 'Charmander',
  5: 'Charmeleon',
  6: 'Charizard',
};

const buildIndex = (count: number) => ({
  count,
  results: Array.from({ length: count }, (_, i) => {
    const id = i + 1;
    return {
      name: (NAMES[id] ?? `mon-${id}`).toLowerCase(),
      url: `https://pokeapi.co/api/v2/pokemon-species/${id}/`,
    };
  }),
});

const member = (id: number, slot = 1) => ({
  slot,
  pokemon: { name: `p${id}`, url: `https://pokeapi.co/api/v2/pokemon/${id}/` },
});

const TYPE_MEMBERS: Record<string, ReturnType<typeof member>[]> = {
  fire: [member(4), member(5), member(6)],
  flying: [member(6, 2)],
  grass: [member(1)],
};

const ok = (body: unknown) =>
  ({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
const fail = () => ({ ok: false, status: 500, json: () => Promise.resolve({}) } as Response);

interface Handlers {
  index: () => Promise<Response>;
  type: (name: string) => Promise<Response>;
}

describe('Pokedex component', () => {
  const fetchMock = vi.fn();
  let handlers: Handlers;
  let wrapper: ReturnType<typeof mount>;

  const names = () => wrapper.findAll('li h3').map(heading => heading.text());
  const status = () => wrapper.get('[role="status"]').text();
  const typeSelect = () => wrapper.get<HTMLSelectElement>('#pokedex-type');
  const sortSelect = () => wrapper.get<HTMLSelectElement>('#pokedex-sort');
  const pageSizeSelect = () => wrapper.get<HTMLSelectElement>('#pokedex-page-size');
  const chooseType = async (label: string) => {
    const option = typeSelect()
      .findAll('option')
      .findIndex(item => item.text() === label);
    typeSelect().element.selectedIndex = option;
    await typeSelect().trigger('change');
  };
  const mountAndLoad = async () => {
    wrapper = mount(Pokedex, { attachTo: document.body });
    await flushPromises();
  };
  const calls = (needle: string) =>
    fetchMock.mock.calls.filter(([url]) => String(url).includes(needle));

  beforeEach(() => {
    localStorage.clear();
    clearPokemonIndexCache();
    clearPokemonTypeMapCache();
    fetchMock.mockReset();
    handlers = {
      index: () => Promise.resolve(ok(buildIndex(60))),
      type: name => Promise.resolve(ok({ pokemon: TYPE_MEMBERS[name] ?? [] })),
    };
    fetchMock.mockImplementation((url: string) =>
      url.includes('/pokemon-species?') ? handlers.index() : handlers.type(url.split('/type/')[1])
    );
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    wrapper?.unmount();
    vi.unstubAllGlobals();
  });

  it('shows a loading state and then the first 12 Pokemon', async () => {
    let resolveIndex: (response: Response) => void = () => {};
    handlers.index = () => new Promise(resolve => (resolveIndex = resolve));
    wrapper = mount(Pokedex, { attachTo: document.body });
    await flushPromises();

    expect(status()).toContain('Loading');
    expect(wrapper.get('ul').attributes('aria-busy')).toBe('true');
    expect(names()).toEqual([]);

    resolveIndex(ok(buildIndex(60)));
    await flushPromises();

    expect(names()).toHaveLength(12);
    expect(names()[0]).toBe('Bulbasaur');
    expect(status()).toBe('Showing 1–12 of 60 Pokemon');
    expect(wrapper.get('ul').attributes('aria-busy')).toBeUndefined();
    expect(wrapper.text()).not.toMatch(/mockups|logos|shoes|bags|electronics|gaming/i);
  });

  it('uses accessible placeholder contrast classes on the search input', async () => {
    await mountAndLoad();
    const search = wrapper.get('#pokedex-search');

    expect(search.classes()).toContain('placeholder:text-gray-500');
    expect(search.classes()).toContain('dark:placeholder:text-gray-300');
    expect(search.classes()).not.toContain('dark:placeholder:text-gray-400');
  });

  it('offers a labelled type select with All types plus the 18 types', async () => {
    await mountAndLoad();

    expect(wrapper.get('label[for="pokedex-type"]').text()).toBe('Type');
    const options = typeSelect().findAll('option');
    expect(options).toHaveLength(19);
    expect(options[0].text()).toBe('All types');
    expect(typeSelect().element.selectedIndex).toBe(0);
    expect(wrapper.find('[aria-pressed]').exists()).toBe(false);
  });

  it('offers a labelled sort select defaulting to number ascending', async () => {
    await mountAndLoad();

    expect(wrapper.get('label[for="pokedex-sort"]').text()).toBe('Sort by');
    expect(
      sortSelect()
        .findAll('option')
        .map(option => option.text())
    ).toEqual(['Number (lowest first)', 'Number (highest first)', 'Name (A–Z)', 'Name (Z–A)']);
    expect(sortSelect().element.value).toBe('number-asc');
  });

  it('sorts by number and name in both directions before paginating', async () => {
    await mountAndLoad();

    await sortSelect().setValue('number-desc');
    expect(names()[0]).toBe('Mon 60');
    expect(status()).toBe('Showing 1–12 of 60 Pokemon');

    await wrapper.get('#pokedex-search').setValue('char');
    expect(names()).toEqual(['Charizard', 'Charmeleon', 'Charmander']);

    await sortSelect().setValue('name-asc');
    expect(names()).toEqual(['Charizard', 'Charmander', 'Charmeleon']);

    await sortSelect().setValue('name-desc');
    expect(names()).toEqual(['Charmeleon', 'Charmander', 'Charizard']);

    await sortSelect().setValue('number-asc');
    expect(names()).toEqual(['Charmander', 'Charmeleon', 'Charizard']);
  });

  it('resets to page 1 when the sort or the type changes', async () => {
    await mountAndLoad();

    await wrapper.get('button[aria-label="Page 2"]').trigger('click');
    expect(status()).toBe('Showing 13–24 of 60 Pokemon');
    await sortSelect().setValue('name-asc');
    expect(status()).toBe('Showing 1–12 of 60 Pokemon');

    await wrapper.get('button[aria-label="Page 5"]').trigger('click');
    expect(status()).toBe('Showing 49–60 of 60 Pokemon');
    await chooseType('Fire');
    expect(status()).toBe('Showing 1–3 of 3 Pokemon');
  });

  it('offers a labelled page size select defaulting to 12', async () => {
    await mountAndLoad();

    expect(wrapper.get('label[for="pokedex-page-size"]').text()).toBe('Pokemon per page');
    expect(
      pageSizeSelect()
        .findAll('option')
        .map(option => option.text())
    ).toEqual(['12', '24', '48']);
    expect(pageSizeSelect().element.value).toBe('12');
    expect(wrapper.text()).toContain('12 Pokemon per page by default');
  });

  it('changes the number of cards per page and resets to page 1', async () => {
    await mountAndLoad();

    await wrapper.get('button[aria-label="Page 5"]').trigger('click');
    expect(status()).toBe('Showing 49–60 of 60 Pokemon');

    await pageSizeSelect().setValue('24');
    expect(names()).toHaveLength(24);
    expect(status()).toBe('Showing 1–24 of 60 Pokemon');
    expect(wrapper.find('button[aria-label="Page 4"]').exists()).toBe(false);

    await wrapper.get('button[aria-label="Page 2"]').trigger('click');
    expect(status()).toBe('Showing 25–48 of 60 Pokemon');

    await pageSizeSelect().setValue('48');
    expect(names()).toHaveLength(48);
    expect(status()).toBe('Showing 1–48 of 60 Pokemon');

    await wrapper.get('button[aria-label="Page 2"]').trigger('click');
    expect(names()).toHaveLength(12);
    expect(status()).toBe('Showing 49–60 of 60 Pokemon');
    expect(wrapper.get('button[aria-label="Next page"]').attributes('disabled')).toBeDefined();
  });

  it('clamps the current page when the list shrinks below it', async () => {
    const resolvers: ((response: Response) => void)[] = [];
    handlers.index = () => new Promise(resolve => resolvers.push(resolve));
    await mountAndLoad();
    resolvers[0](ok(buildIndex(60)));
    await flushPromises();

    await pageSizeSelect().setValue('24');
    await wrapper.get('button[aria-label="Page 3"]').trigger('click');
    expect(status()).toBe('Showing 49–60 of 60 Pokemon');

    clearPokemonIndexCache();
    const vm = wrapper.vm as unknown as { loadIndex: () => Promise<void> };
    void vm.loadIndex();
    await flushPromises();
    resolvers[1](ok(buildIndex(30)));
    await flushPromises();

    expect(status()).toBe('Showing 25–30 of 30 Pokemon');
    expect(names()).toHaveLength(6);
  });

  it('keeps the search, type filter and sort when the page size changes', async () => {
    await mountAndLoad();

    await chooseType('Fire');
    await sortSelect().setValue('name-desc');
    await wrapper.get('#pokedex-search').setValue('char');
    expect(names()).toEqual(['Charmeleon', 'Charmander', 'Charizard']);

    await pageSizeSelect().setValue('48');

    expect(names()).toEqual(['Charmeleon', 'Charmander', 'Charizard']);
    expect(status()).toBe('Showing 1–3 of 3 Pokemon');
    expect(sortSelect().element.value).toBe('name-desc');
    expect(typeSelect().element.options[typeSelect().element.selectedIndex].text).toBe('Fire');
    expect(wrapper.get<HTMLInputElement>('#pokedex-search').element.value).toBe('char');
  });

  it('remembers a valid page size and ignores an invalid stored value', async () => {
    await mountAndLoad();
    await pageSizeSelect().setValue('48');
    expect(localStorage.getItem('pokedex.pageSize')).toBe('48');
    wrapper.unmount();

    await mountAndLoad();
    expect(pageSizeSelect().element.value).toBe('48');
    expect(names()).toHaveLength(48);
    wrapper.unmount();

    localStorage.setItem('pokedex.pageSize', '13');
    await mountAndLoad();
    expect(pageSizeSelect().element.value).toBe('12');
    expect(names()).toHaveLength(12);
  });

  it('shows type badges once the type map is loaded', async () => {
    await mountAndLoad();

    const charizard = wrapper.findAll('li').find(li => li.text().includes('Charizard'));
    expect(charizard?.text()).toContain('Fire');
    expect(charizard?.text()).toContain('Flying');
  });

  it('searches by name and number, narrows the counts and resets to page 1', async () => {
    await mountAndLoad();

    await wrapper.get('button[aria-label="Page 2"]').trigger('click');
    expect(status()).toBe('Showing 13–24 of 60 Pokemon');

    await wrapper.get('#pokedex-search').setValue('mon');
    expect(status()).toBe('Showing 1–12 of 56 Pokemon');

    await wrapper.get('#pokedex-search').setValue('squirt');
    await wrapper.get('#pokedex-search').setValue('charm');
    expect(names()).toEqual(['Charmander', 'Charmeleon']);
    expect(status()).toBe('Showing 1–2 of 2 Pokemon');

    await wrapper.get('#pokedex-search').setValue('#0006');
    expect(names()).toEqual(['Charizard']);
  });

  it('filters by type with the type select', async () => {
    await mountAndLoad();

    await chooseType('Fire');

    expect(names()).toEqual(['Charmander', 'Charmeleon', 'Charizard']);
    expect(status()).toBe('Showing 1–3 of 3 Pokemon');

    await chooseType('All types');
    expect(status()).toBe('Showing 1–12 of 60 Pokemon');
  });

  it('disables the type select with a visible hint while the type map loads', async () => {
    handlers.type = () => new Promise(() => {});
    await mountAndLoad();

    expect(typeSelect().attributes('disabled')).toBeDefined();
    expect(typeSelect().attributes('aria-describedby')).toBe('pokedex-type-status');
    expect(sortSelect().attributes('disabled')).toBeUndefined();
    expect(wrapper.get('#pokedex-type-status').text()).toContain('Loading types');
    expect(names()).toHaveLength(12);
  });

  it('renders the controls, statuses and type labels in Polish', async () => {
    i18n.global.locale.value = 'pl';
    await mountAndLoad();

    expect(wrapper.get('label[for="pokedex-type"]').text()).toBe('Typ');
    expect(typeSelect().findAll('option')[0].text()).toBe('Wszystkie typy');
    expect(typeSelect().text()).toContain('Ognisty');
    expect(typeSelect().text()).toContain('Baśniowy');
    expect(wrapper.get('label[for="pokedex-page-size"]').text()).toBe('Pokemonów na stronę');
    expect(status()).toBe('Wyświetlono 1–12 z 60 Pokemonów');

    const charizard = wrapper.findAll('li').find(li => li.text().includes('Charizard'));
    expect(charizard?.text()).toContain('Ognisty');
    expect(charizard?.text()).toContain('Latający');

    await chooseType('Ognisty');
    expect(status()).toBe('Wyświetlono 1–3 z 3 Pokemonów');

    await wrapper.get('#pokedex-search').setValue('#0006');
    expect(status()).toBe('Wyświetlono 1–1 z 1 Pokemona');
  });

  it('shows an empty state when nothing matches', async () => {
    await mountAndLoad();

    await wrapper.get('#pokedex-search').setValue('pikachu');

    expect(names()).toEqual([]);
    expect(status()).toContain('No Pokemon match');
    expect(wrapper.find('nav').exists()).toBe(false);
  });

  it('shows an error with a retry when the index fails', async () => {
    handlers.index = () => Promise.resolve(fail());
    await mountAndLoad();

    expect(wrapper.get('[role="alert"]').text()).toContain('could not load the Pokedex');
    expect(names()).toEqual([]);

    handlers.index = () => Promise.resolve(ok(buildIndex(60)));
    await wrapper.get('[role="alert"] button').trigger('click');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(names()).toHaveLength(12);
    expect(calls('/pokemon-species?')).toHaveLength(2);
  });

  it('keeps search working when the type map fails and retries it independently', async () => {
    handlers.type = () => Promise.resolve(fail());
    await mountAndLoad();

    const alert = wrapper.get('[role="alert"]');
    expect(alert.text()).toContain('Type filters');
    expect(wrapper.findAll('li').some(li => li.text().includes('Flying'))).toBe(false);
    expect(typeSelect().attributes('disabled')).toBeDefined();

    await wrapper.get('#pokedex-search').setValue('charm');
    expect(names()).toEqual(['Charmander', 'Charmeleon']);
    expect(wrapper.find('li span[style]').exists()).toBe(false);

    handlers.type = name => Promise.resolve(ok({ pokemon: TYPE_MEMBERS[name] ?? [] }));
    await alert.get('button').trigger('click');
    await flushPromises();

    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    expect(typeSelect().attributes('disabled')).toBeUndefined();
    expect(calls('/pokemon-species?')).toHaveLength(1);
  });

  it('paginates with Next and Previous and moves focus to the status', async () => {
    await mountAndLoad();

    await wrapper.get('button[aria-label="Next page"]').trigger('click');
    expect(names()[0]).toBe('Mon 13');
    expect(status()).toBe('Showing 13–24 of 60 Pokemon');
    expect(document.activeElement).toBe(wrapper.get('[role="status"]').element);

    await wrapper.get('button[aria-label="Page 5"]').trigger('click');
    expect(status()).toBe('Showing 49–60 of 60 Pokemon');
    expect(wrapper.get('button[aria-label="Next page"]').attributes('disabled')).toBeDefined();

    await wrapper.get('button[aria-label="Previous page"]').trigger('click');
    expect(status()).toBe('Showing 37–48 of 60 Pokemon');
    await wrapper.get('button[aria-label="Page 1"]').trigger('click');
    expect(status()).toBe('Showing 1–12 of 60 Pokemon');
    expect(wrapper.get('button[aria-label="Previous page"]').attributes('disabled')).toBeDefined();
  });

  it('shows a fallback icon when an image fails to load', async () => {
    await mountAndLoad();
    const firstImage = wrapper.get('li img');
    expect(firstImage.attributes('src')).toContain('/official-artwork/1.png');

    await firstImage.trigger('error');

    const icons = wrapper.get('ul').findAll('[data-test="pokemon-fallback"]');
    expect(icons).toHaveLength(1);
    expect(icons[0].element.tagName.toLowerCase()).toBe('svg');
    expect(icons[0].attributes('aria-hidden')).toBe('true');
    expect(wrapper.findAll('li img')).toHaveLength(11);
  });

  it('aborts in-flight requests on unmount and ignores their late responses', async () => {
    let resolveIndex: (response: Response) => void = () => {};
    handlers.index = () => new Promise(resolve => (resolveIndex = resolve));
    handlers.type = () => new Promise(() => {});
    await mountAndLoad();

    const signals = fetchMock.mock.calls.map(([, init]) => (init as RequestInit).signal);
    expect(signals).toHaveLength(19);
    signals.forEach(signal => expect(signal?.aborted).toBe(false));

    wrapper.unmount();

    signals.forEach(signal => expect(signal?.aborted).toBe(true));
    resolveIndex(ok(buildIndex(60)));
    await flushPromises();
  });

  it('aborts the previous index request on retry and ignores its stale response', async () => {
    const resolvers: ((response: Response) => void)[] = [];
    handlers.index = () => new Promise(resolve => resolvers.push(resolve));
    await mountAndLoad();

    const vm = wrapper.vm as unknown as { loadIndex: () => Promise<void> };
    void vm.loadIndex();
    await flushPromises();

    const [first, second] = calls('/pokemon-species?').map(
      ([, init]) => (init as RequestInit).signal
    );
    expect(first?.aborted).toBe(true);
    expect(second?.aborted).toBe(false);

    resolvers[1](ok(buildIndex(3)));
    await flushPromises();
    expect(status()).toBe('Showing 1–3 of 3 Pokemon');

    resolvers[0](ok(buildIndex(60)));
    await flushPromises();
    expect(status()).toBe('Showing 1–3 of 3 Pokemon');
    expect(names()).toHaveLength(3);
  });
});
