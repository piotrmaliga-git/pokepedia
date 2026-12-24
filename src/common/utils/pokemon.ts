import {
  DEFAULT_POKEMON_PAGE_SIZE,
  MAX_BASE_STAT,
  POKEDEX_PAGE_SIZE_STORAGE_KEY,
  POKEMON_PAGE_SIZES,
  TYPE_COLORS,
} from '@/common/constants/pokemon';
import { POKEMON_ARTWORK_BASE_URL } from '@/common/references/urls';
import type {
  PokemonIndexEntry,
  PokemonPageSize,
  PokemonSort,
  PokemonType,
  PokemonTypeMap,
  TypeColorStyle,
} from '@/common/types/pokemon';

export const formatPokedexNumber = (id: number): string => `#${String(id).padStart(4, '0')}`;

export const spriteUrl = (id: number): string => `${POKEMON_ARTWORK_BASE_URL}/${id}.png`;

export const filterPokemon = (
  list: PokemonIndexEntry[],
  query: string,
  type: PokemonType | null,
  typeMap?: PokemonTypeMap | null
): PokemonIndexEntry[] => {
  const needle = query.trim().toLowerCase().replace(/^#/, '');
  const numberNeedle = needle.replace(/^0+/, '');

  return list.filter(pokemon => {
    const matchesType = type === null || (typeMap?.get(pokemon.id)?.includes(type) ?? false);
    const matchesQuery =
      needle === '' ||
      pokemon.name.toLowerCase().includes(needle) ||
      pokemon.slug.toLowerCase().includes(needle) ||
      String(pokemon.id) === numberNeedle;

    return matchesType && matchesQuery;
  });
};

export const isPokemonPageSize = (value: unknown): value is PokemonPageSize =>
  typeof value === 'number' && (POKEMON_PAGE_SIZES as readonly number[]).includes(value);

export const parsePokemonPageSize = (value: string | null | undefined): PokemonPageSize => {
  const parsed = value == null || value.trim() === '' ? NaN : Number(value);
  return isPokemonPageSize(parsed) ? parsed : DEFAULT_POKEMON_PAGE_SIZE;
};

export const sortPokemon = <T extends PokemonIndexEntry>(
  list: readonly T[],
  sort: PokemonSort,
  locale?: string
): T[] => {
  const sorted = [...list];

  if (sort === 'number-asc') {
    return sorted.sort((a, b) => a.id - b.id);
  }

  if (sort === 'number-desc') {
    return sorted.sort((a, b) => b.id - a.id);
  }

  const collator = new Intl.Collator(locale, { sensitivity: 'base', numeric: true });
  const direction = sort === 'name-asc' ? 1 : -1;

  return sorted.sort((a, b) => direction * collator.compare(a.name, b.name) || a.id - b.id);
};

export const readStoredPokemonPageSize = (): PokemonPageSize => {
  try {
    return parsePokemonPageSize(globalThis.localStorage?.getItem(POKEDEX_PAGE_SIZE_STORAGE_KEY));
  } catch {
    return DEFAULT_POKEMON_PAGE_SIZE;
  }
};

export const getTypeColorStyle = (type: string): TypeColorStyle | undefined => {
  const colors = TYPE_COLORS[type as PokemonType];
  return colors ? { backgroundColor: colors.bg, color: colors.text } : undefined;
};

export const getStatWidth = (value: number): string =>
  `${Math.max(0, Math.min(100, (value / MAX_BASE_STAT) * 100))}%`;

export const normalizeFlavorText = (text: string): string =>
  text
    .replace(/\u00ad/g, '')
    .replace(/[\f\n\r\v]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const stripPokemonAccent = (text: string): string => text.replace(/pok[eé]mon/gi, 'Pokemon');

export const getIdFromResourceUrl = (url: string): number | null => {
  const match = /\/(\d+)\/?$/.exec(url);
  return match ? Number(match[1]) : null;
};
