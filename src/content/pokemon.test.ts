import { describe, expect, it } from 'vitest';

import {
  POKEMON_TYPES,
  TYPE_COLORS,
  DEFAULT_POKEMON_PAGE_SIZE,
  clampPage,
  filterPokemon,
  formatPokedexNumber,
  getPageCount,
  paginate,
  parsePokemonPageSize,
  sortPokemon,
  spriteUrl,
  type PokemonIndexEntry,
  type PokemonType,
  type PokemonTypeMap,
} from '@/content/pokemon';

const POKEMON: PokemonIndexEntry[] = [
  { id: 1, name: 'Bulbasaur', slug: 'bulbasaur' },
  { id: 4, name: 'Charmander', slug: 'charmander' },
  { id: 5, name: 'Charmeleon', slug: 'charmeleon' },
  { id: 6, name: 'Charizard', slug: 'charizard' },
  { id: 9, name: 'Blastoise', slug: 'blastoise' },
  { id: 12, name: 'Butterfree', slug: 'butterfree' },
  { id: 122, name: 'Mr Mime', slug: 'mr-mime' },
];

const TYPES: PokemonTypeMap = new Map<number, PokemonType[]>([
  [1, ['Grass', 'Poison']],
  [4, ['Fire']],
  [5, ['Fire']],
  [6, ['Fire', 'Flying']],
  [9, ['Water']],
  [12, ['Bug', 'Flying']],
  [122, ['Psychic', 'Fairy']],
]);

const names = (list: PokemonIndexEntry[]) => list.map(p => p.name);

describe('filterPokemon', () => {
  it('returns every Pokemon for an empty query and no type', () => {
    expect(filterPokemon(POKEMON, '', null)).toHaveLength(POKEMON.length);
    expect(filterPokemon(POKEMON, '   ', null)).toHaveLength(POKEMON.length);
  });

  it('matches names case-insensitively', () => {
    expect(names(filterPokemon(POKEMON, 'CHAR', null))).toEqual([
      'Charmander',
      'Charmeleon',
      'Charizard',
    ]);
  });

  it('matches the slug', () => {
    expect(names(filterPokemon(POKEMON, 'mr-mi', null))).toEqual(['Mr Mime']);
  });

  it('matches Pokedex numbers exactly, with or without # and leading zeros', () => {
    expect(names(filterPokemon(POKEMON, '6', null))).toEqual(['Charizard']);
    expect(names(filterPokemon(POKEMON, '#0006', null))).toEqual(['Charizard']);
    expect(names(filterPokemon(POKEMON, '12', null))).toEqual(['Butterfree']);
  });

  it('filters by type, including secondary types', () => {
    expect(names(filterPokemon(POKEMON, '', 'Flying', TYPES))).toEqual(['Charizard', 'Butterfree']);
    expect(filterPokemon(POKEMON, '', 'Water', TYPES)).toHaveLength(1);
  });

  it('combines the query and the type', () => {
    expect(names(filterPokemon(POKEMON, 'but', 'Bug', TYPES))).toEqual(['Butterfree']);
    expect(filterPokemon(POKEMON, 'but', 'Fire', TYPES)).toEqual([]);
  });

  it('matches nothing for a type when no type map is available', () => {
    expect(filterPokemon(POKEMON, '', 'Fire')).toEqual([]);
    expect(filterPokemon(POKEMON, '', 'Fire', null)).toEqual([]);
  });
});

describe('pagination helpers', () => {
  const list = Array.from({ length: 50 }, (_, index) => index + 1);

  it('counts pages and always returns at least one', () => {
    expect(getPageCount(50, 24)).toBe(3);
    expect(getPageCount(48, 24)).toBe(2);
    expect(getPageCount(0, 24)).toBe(1);
  });

  it('clamps pages into range', () => {
    expect(clampPage(0, 3)).toBe(1);
    expect(clampPage(-4, 3)).toBe(1);
    expect(clampPage(9, 3)).toBe(3);
    expect(clampPage(Number.NaN, 3)).toBe(1);
    expect(clampPage(2, 3)).toBe(2);
  });

  it('slices a page and clamps out-of-range pages', () => {
    expect(paginate(list, 1, 24)).toEqual(list.slice(0, 24));
    expect(paginate(list, 3, 24)).toEqual([49, 50]);
    expect(paginate(list, 99, 24)).toEqual([49, 50]);
    expect(paginate(list, 0, 24)).toEqual(list.slice(0, 24));
    expect(paginate([], 1, 24)).toEqual([]);
  });
});

describe('formatting', () => {
  it('formats Pokedex numbers', () => {
    expect(formatPokedexNumber(7)).toBe('#0007');
    expect(formatPokedexNumber(1025)).toBe('#1025');
    expect(formatPokedexNumber(10000)).toBe('#10000');
  });

  it('points to the official artwork', () => {
    expect(spriteUrl(25)).toBe(
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png'
    );
  });
});

const luminance = (hex: string): number => {
  const channels = [1, 3, 5].map(start => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};

const contrast = (a: string, b: string): number => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

describe('TYPE_COLORS', () => {
  it('covers all 18 types', () => {
    expect(POKEMON_TYPES).toHaveLength(18);
  });

  it.each(POKEMON_TYPES)('%s keeps a text contrast of at least 4.5:1', type => {
    const { bg, text } = TYPE_COLORS[type];
    expect(contrast(bg, text)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('sortPokemon', () => {
  const shuffled = [POKEMON[3], POKEMON[6], POKEMON[0], POKEMON[4], POKEMON[1]];

  it('orders by Pokedex number in both directions', () => {
    expect(sortPokemon(shuffled, 'number-asc').map(p => p.id)).toEqual([1, 4, 6, 9, 122]);
    expect(sortPokemon(shuffled, 'number-desc').map(p => p.id)).toEqual([122, 9, 6, 4, 1]);
  });

  it('orders by name in both directions', () => {
    expect(names(sortPokemon(shuffled, 'name-asc', 'en'))).toEqual([
      'Blastoise',
      'Bulbasaur',
      'Charizard',
      'Charmander',
      'Mr Mime',
    ]);
    expect(names(sortPokemon(shuffled, 'name-desc', 'en'))).toEqual([
      'Mr Mime',
      'Charmander',
      'Charizard',
      'Bulbasaur',
      'Blastoise',
    ]);
  });

  it('compares names with the active locale', () => {
    const list: PokemonIndexEntry[] = [
      { id: 2, name: 'Zubat', slug: 'zubat' },
      { id: 1, name: 'Łabędź', slug: 'labedz' },
      { id: 3, name: 'Lapras', slug: 'lapras' },
    ];

    expect(names(sortPokemon(list, 'name-asc', 'pl'))).toEqual(['Lapras', 'Łabędź', 'Zubat']);
  });

  it('does not mutate the input list', () => {
    const copy = [...shuffled];
    sortPokemon(shuffled, 'name-desc', 'en');

    expect(shuffled).toEqual(copy);
  });
});

describe('parsePokemonPageSize', () => {
  it('accepts only the allowed page sizes', () => {
    expect(parsePokemonPageSize('12')).toBe(12);
    expect(parsePokemonPageSize('24')).toBe(24);
    expect(parsePokemonPageSize('48')).toBe(48);
  });

  it('falls back to the default for missing or invalid values', () => {
    for (const value of [null, undefined, '', ' ', '0', '13', '-24', '24.5', 'abc', 'Infinity']) {
      expect(parsePokemonPageSize(value)).toBe(DEFAULT_POKEMON_PAGE_SIZE);
    }
    expect(DEFAULT_POKEMON_PAGE_SIZE).toBe(12);
  });
});
