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

export type PokemonSort = 'number-asc' | 'number-desc' | 'name-asc' | 'name-desc';

export interface PokemonDetailsStat {
  key: string;
  label: string;
  value: number;
}

export interface PokemonDetailsAbility {
  name: string;
  hidden: boolean;
}

export interface PokemonDetails {
  id: number;
  name: string;
  imageUrl: string;
  types: string[];
  height?: number;
  weight?: number;
  abilities: PokemonDetailsAbility[];
  stats: PokemonDetailsStat[];
  genus?: string;
  flavorText?: string;
}

export type PokemonPageSize = 12 | 24 | 48;

export type TypeColorStyle = {
  backgroundColor: string;
  color: string;
};

export interface SavedPokemonAction {
  id: number;
  saved: boolean;
}
