import type { PokemonPageSize, PokemonSort, PokemonType } from '@/common/types/pokemon';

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

export const POKEMON_PAGE_SIZES: readonly PokemonPageSize[] = [12, 24, 48];

export const DEFAULT_POKEMON_PAGE_SIZE: PokemonPageSize = 12;

export const POKEMON_SORTS: PokemonSort[] = ['number-asc', 'number-desc', 'name-asc', 'name-desc'];

export const POKEDEX_PAGE_SIZE_STORAGE_KEY = 'pokedex.pageSize';

export const MAX_BASE_STAT = 255;

export const MAX_SPECIES_ID = 10000;

export const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
};

export const POKEAPI_TYPE_NAMES = [
  'normal',
  'fire',
  'water',
  'grass',
  'electric',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
] as const;
