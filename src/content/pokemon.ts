export type PokemonType =
  | 'Normal'
  | 'Fire'
  | 'Water'
  | 'Grass'
  | 'Electric'
  | 'Ice'
  | 'Fighting'
  | 'Poison'
  | 'Ground'
  | 'Flying'
  | 'Psychic'
  | 'Bug'
  | 'Rock'
  | 'Ghost'
  | 'Dragon'
  | 'Dark'
  | 'Steel'
  | 'Fairy';

export interface PokemonIndexEntry {
  id: number;
  name: string;
  slug: string;
}

export type PokemonTypeMap = Map<number, PokemonType[]>;

export type PokemonCard = PokemonIndexEntry & { types?: PokemonType[] };

const DARK_TEXT = '#111827';
const LIGHT_TEXT = '#FFFFFF';

export const TYPE_COLORS: Record<PokemonType, { bg: string; text: string }> = {
  Normal: { bg: '#A8A77A', text: DARK_TEXT },
  Fire: { bg: '#FD7D24', text: DARK_TEXT },
  Water: { bg: '#4592C4', text: DARK_TEXT },
  Grass: { bg: '#9BCC50', text: DARK_TEXT },
  Electric: { bg: '#EED535', text: DARK_TEXT },
  Ice: { bg: '#51C4E7', text: DARK_TEXT },
  Fighting: { bg: '#C22E28', text: LIGHT_TEXT },
  Poison: { bg: '#B97FC9', text: DARK_TEXT },
  Ground: { bg: '#AB9842', text: DARK_TEXT },
  Flying: { bg: '#BDB9B8', text: DARK_TEXT },
  Psychic: { bg: '#F366B9', text: DARK_TEXT },
  Bug: { bg: '#729F3F', text: DARK_TEXT },
  Rock: { bg: '#A38C21', text: DARK_TEXT },
  Ghost: { bg: '#7B62A3', text: LIGHT_TEXT },
  Dragon: { bg: '#7038F8', text: LIGHT_TEXT },
  Dark: { bg: '#707070', text: LIGHT_TEXT },
  Steel: { bg: '#B7B9D0', text: DARK_TEXT },
  Fairy: { bg: '#FDB9E9', text: DARK_TEXT },
};

export const POKEMON_TYPES = Object.keys(TYPE_COLORS) as PokemonType[];

export const formatPokedexNumber = (id: number): string => `#${String(id).padStart(4, '0')}`;

export const spriteUrl = (id: number): string =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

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

export const getPageCount = (total: number, pageSize: number): number =>
  Math.max(1, Math.ceil(total / pageSize));

export const clampPage = (page: number, pageCount: number): number =>
  Math.min(Math.max(1, Math.floor(page) || 1), pageCount);

export const paginate = <T>(list: T[], page: number, pageSize: number): T[] => {
  const current = clampPage(page, getPageCount(list.length, pageSize));
  return list.slice((current - 1) * pageSize, current * pageSize);
};

export const POKEMON_PAGE_SIZES = [12, 24, 48] as const;

export type PokemonPageSize = (typeof POKEMON_PAGE_SIZES)[number];

export const DEFAULT_POKEMON_PAGE_SIZE: PokemonPageSize = 12;

export const isPokemonPageSize = (value: unknown): value is PokemonPageSize =>
  typeof value === 'number' && (POKEMON_PAGE_SIZES as readonly number[]).includes(value);

export const parsePokemonPageSize = (value: string | null | undefined): PokemonPageSize => {
  const parsed = value == null || value.trim() === '' ? NaN : Number(value);
  return isPokemonPageSize(parsed) ? parsed : DEFAULT_POKEMON_PAGE_SIZE;
};

export type PokemonSort = 'number-asc' | 'number-desc' | 'name-asc' | 'name-desc';

export const POKEMON_SORTS: PokemonSort[] = ['number-asc', 'number-desc', 'name-asc', 'name-desc'];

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
