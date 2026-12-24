import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  clearPokemonCache,
  clearPokemonIndexCache,
  clearPokemonTypeMapCache,
  fetchPokemonDetails,
  fetchPokemonIndex,
  fetchPokemonTypeMap,
  mapPokemonDetails,
} from './pokeapi';
import { normalizeFlavorText } from '@/common/utils/pokemon';

const pokemonFixture = {
  id: 6,
  name: 'charizard',
  height: 17,
  weight: 905,
  types: [
    { slot: 2, type: { name: 'flying' } },
    { slot: 1, type: { name: 'fire' } },
  ],
  abilities: [
    { slot: 3, is_hidden: true, ability: { name: 'solar-power' } },
    { slot: 1, is_hidden: false, ability: { name: 'blaze' } },
  ],
  stats: [
    { base_stat: 78, stat: { name: 'hp' } },
    { base_stat: 109, stat: { name: 'special-attack' } },
  ],
  sprites: { other: { 'official-artwork': { front_default: 'https://img/6.png' } } },
};

const speciesFixture = {
  genera: [
    { genus: 'Flamme', language: { name: 'fr' } },
    { genus: 'Flame Pokemon', language: { name: 'en' } },
  ],
  flavor_text_entries: [
    { flavor_text: 'Feu', language: { name: 'fr' } },
    { flavor_text: 'Spits fire\nthat is\fhot\u00ad enough.', language: { name: 'en' } },
  ],
};

const jsonResponse = (body: unknown, ok = true, status = 200) =>
  ({ ok, status, json: () => Promise.resolve(body) } as Response);

describe('mapPokemonDetails', () => {
  it('converts units, orders and labels fields', () => {
    const details = mapPokemonDetails(pokemonFixture, speciesFixture);

    expect(details.name).toBe('Charizard');
    expect(details.height).toBe(1.7);
    expect(details.weight).toBe(90.5);
    expect(details.types).toEqual(['Fire', 'Flying']);
    expect(details.abilities).toEqual([
      { name: 'Blaze', hidden: false },
      { name: 'Solar Power', hidden: true },
    ]);
    expect(details.stats).toEqual([
      { key: 'hp', label: 'HP', value: 78 },
      { key: 'special-attack', label: 'Sp. Atk', value: 109 },
    ]);
    expect(details.imageUrl).toBe('https://img/6.png');
    expect(details.genus).toBe('Flame Pokemon');
    expect(details.flavorText).toBe('Spits fire that is hot enough.');
  });

  it('falls back to the sprite and omits missing fields', () => {
    const details = mapPokemonDetails({ id: 6, name: 'charizard' });

    expect(details.imageUrl).toContain('/official-artwork/6.png');
    expect(details).not.toHaveProperty('height');
    expect(details).not.toHaveProperty('weight');
    expect(details).not.toHaveProperty('genus');
    expect(details).not.toHaveProperty('flavorText');
    expect(details.stats).toEqual([]);
  });

  it('spells Pokemon without the accent in genus and flavor text', () => {
    const details = mapPokemonDetails(pokemonFixture, {
      genera: [{ genus: 'Flame Pokémon', language: { name: 'en' } }],
      flavor_text_entries: [
        { flavor_text: 'A rare POKéMON and a Pokémon.', language: { name: 'en' } },
      ],
    });

    expect(details.genus).toBe('Flame Pokemon');
    expect(details.flavorText).toBe('A rare Pokemon and a Pokemon.');
  });

  it('normalizes flavor text', () => {
    expect(normalizeFlavorText('a\fb\nc  \u00add')).toBe('a b c d');
  });
});

describe('fetchPokemonDetails', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    clearPokemonCache();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('requests both endpoints with the abort signal', async () => {
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve(jsonResponse(url.includes('species') ? speciesFixture : pokemonFixture))
    );
    const { signal } = new AbortController();

    const details = await fetchPokemonDetails(6, signal);

    expect(details.name).toBe('Charizard');
    expect(fetchMock).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon/6', { signal });
    expect(fetchMock).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon-species/6', {
      signal,
    });
  });

  it('throws on a non-OK response and does not cache it', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, false, 500));
    await expect(fetchPokemonDetails(6)).rejects.toThrow('500');

    fetchMock.mockClear();
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve(jsonResponse(url.includes('species') ? speciesFixture : pokemonFixture))
    );
    await fetchPokemonDetails(6);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('serves repeated requests from the cache', async () => {
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve(jsonResponse(url.includes('species') ? speciesFixture : pokemonFixture))
    );

    await fetchPokemonDetails(6);
    await fetchPokemonDetails(6);

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

const speciesUrl = (id: number) => `https://pokeapi.co/api/v2/pokemon-species/${id}/`;
const pokemonUrl = (id: number) => `https://pokeapi.co/api/v2/pokemon/${id}/`;

describe('fetchPokemonIndex', () => {
  const fetchMock = vi.fn();
  const indexBody = {
    count: 3,
    results: [
      { name: 'mr-mime', url: speciesUrl(122) },
      { name: 'bulbasaur', url: speciesUrl(1) },
      { name: 'charizard', url: speciesUrl(6) },
    ],
  };

  beforeEach(() => {
    clearPokemonIndexCache();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('parses ids, humanizes names, sorts by id and passes the signal', async () => {
    fetchMock.mockResolvedValue(jsonResponse(indexBody));
    const { signal } = new AbortController();

    const index = await fetchPokemonIndex(signal);

    expect(index).toEqual([
      { id: 1, name: 'Bulbasaur', slug: 'bulbasaur' },
      { id: 6, name: 'Charizard', slug: 'charizard' },
      { id: 122, name: 'Mr Mime', slug: 'mr-mime' },
    ]);
    expect(fetchMock).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon-species?limit=2000', {
      signal,
    });
  });

  it('caches a successful result', async () => {
    fetchMock.mockResolvedValue(jsonResponse(indexBody));

    await fetchPokemonIndex();
    await fetchPokemonIndex();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws on a non-OK response and does not cache it', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, false, 503));
    await expect(fetchPokemonIndex()).rejects.toThrow('503');

    fetchMock.mockResolvedValue(jsonResponse(indexBody));
    expect(await fetchPokemonIndex()).toHaveLength(3);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe('fetchPokemonTypeMap', () => {
  const fetchMock = vi.fn();

  const route = (url: string) => {
    const type = url.split('/type/')[1];
    const members: Record<string, { slot: number; pokemon: { url: string } }[]> = {
      fire: [
        { slot: 1, pokemon: { url: pokemonUrl(6) } },
        { slot: 1, pokemon: { url: pokemonUrl(10034) } },
      ],
      flying: [
        { slot: 2, pokemon: { url: pokemonUrl(6) } },
        { slot: 1, pokemon: { url: pokemonUrl(16) } },
      ],
      normal: [{ slot: 2, pokemon: { url: pokemonUrl(16) } }],
    };
    return jsonResponse({ pokemon: members[type] ?? [] });
  };

  beforeEach(() => {
    clearPokemonTypeMapCache();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('requests the 18 types in parallel with the signal and orders types by slot', async () => {
    fetchMock.mockImplementation((url: string) => Promise.resolve(route(url)));
    const { signal } = new AbortController();

    const map = await fetchPokemonTypeMap(signal);

    expect(fetchMock).toHaveBeenCalledTimes(18);
    expect(fetchMock).toHaveBeenCalledWith('https://pokeapi.co/api/v2/type/fairy', { signal });
    expect(map.get(6)).toEqual(['Fire', 'Flying']);
    expect(map.get(16)).toEqual(['Flying', 'Normal']);
  });

  it('ignores alternate forms', async () => {
    fetchMock.mockImplementation((url: string) => Promise.resolve(route(url)));

    const map = await fetchPokemonTypeMap();

    expect(map.has(10034)).toBe(false);
    expect(map.get(999)).toBeUndefined();
  });

  it('caches a successful result', async () => {
    fetchMock.mockImplementation((url: string) => Promise.resolve(route(url)));

    await fetchPokemonTypeMap();
    await fetchPokemonTypeMap();

    expect(fetchMock).toHaveBeenCalledTimes(18);
  });

  it('propagates errors and does not cache them', async () => {
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve(url.endsWith('/type/dark') ? jsonResponse({}, false, 500) : route(url))
    );
    await expect(fetchPokemonTypeMap()).rejects.toThrow('500');

    fetchMock.mockClear();
    fetchMock.mockImplementation((url: string) => Promise.resolve(route(url)));
    await fetchPokemonTypeMap();
    expect(fetchMock).toHaveBeenCalledTimes(18);
  });
});
