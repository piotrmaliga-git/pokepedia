export interface NamedResource {
  name: string;
}

export interface PokemonResponse {
  id: number;
  name: string;
  height?: number;
  weight?: number;
  types?: { slot: number; type: NamedResource }[];
  abilities?: { ability: NamedResource; is_hidden: boolean; slot: number }[];
  stats?: { base_stat: number; stat: NamedResource }[];
  sprites?: { other?: { 'official-artwork'?: { front_default?: string | null } } };
}

export interface SpeciesResponse {
  genera?: { genus: string; language: NamedResource }[];
  flavor_text_entries?: { flavor_text: string; language: NamedResource }[];
}

export interface SpeciesListResponse {
  results?: { name: string; url: string }[];
}

export interface TypeResponse {
  pokemon?: { slot: number; pokemon: { url: string } }[];
}
