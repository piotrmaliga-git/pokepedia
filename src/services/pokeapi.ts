import {
  spriteUrl,
  type PokemonIndexEntry,
  type PokemonType,
  type PokemonTypeMap,
} from '@/content/pokemon';

export const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2';

interface NamedResource {
  name: string;
}

interface PokemonResponse {
  id: number;
  name: string;
  height?: number;
  weight?: number;
  types?: { slot: number; type: NamedResource }[];
  abilities?: { ability: NamedResource; is_hidden: boolean; slot: number }[];
  stats?: { base_stat: number; stat: NamedResource }[];
  sprites?: { other?: { 'official-artwork'?: { front_default?: string | null } } };
}

interface SpeciesResponse {
  genera?: { genus: string; language: NamedResource }[];
  flavor_text_entries?: { flavor_text: string; language: NamedResource }[];
}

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

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Attack',
  defense: 'Defense',
  'special-attack': 'Sp. Atk',
  'special-defense': 'Sp. Def',
  speed: 'Speed',
};

const cache = new Map<number, PokemonDetails>();

export const clearPokemonCache = (): void => cache.clear();

export const humanize = (value: string): string =>
  value
    .split('-')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export const normalizeFlavorText = (text: string): string =>
  text
    .replace(/\u00ad/g, '')
    .replace(/[\f\n\r\v]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const stripPokemonAccent = (text: string): string => text.replace(/pok[eé]mon/gi, 'Pokemon');

export const mapPokemonDetails = (
  pokemon: PokemonResponse,
  species?: SpeciesResponse
): PokemonDetails => {
  const details: PokemonDetails = {
    id: pokemon.id,
    name: humanize(pokemon.name),
    imageUrl: pokemon.sprites?.other?.['official-artwork']?.front_default || spriteUrl(pokemon.id),
    types: [...(pokemon.types ?? [])]
      .sort((a, b) => a.slot - b.slot)
      .map(t => humanize(t.type.name)),
    abilities: [...(pokemon.abilities ?? [])]
      .sort((a, b) => a.slot - b.slot)
      .map(a => ({ name: humanize(a.ability.name), hidden: a.is_hidden })),
    stats: (pokemon.stats ?? [])
      .filter(s => s.stat.name in STAT_LABELS)
      .map(s => ({ key: s.stat.name, label: STAT_LABELS[s.stat.name], value: s.base_stat })),
  };

  if (typeof pokemon.height === 'number') {
    details.height = pokemon.height / 10;
  }
  if (typeof pokemon.weight === 'number') {
    details.weight = pokemon.weight / 10;
  }

  const genus = species?.genera?.find(g => g.language.name === 'en')?.genus;
  if (genus) {
    details.genus = stripPokemonAccent(genus);
  }

  const flavor = species?.flavor_text_entries
    ?.filter(entry => entry.language.name === 'en')
    .map(entry => normalizeFlavorText(entry.flavor_text))
    .find(Boolean);
  if (flavor) {
    details.flavorText = stripPokemonAccent(flavor);
  }

  return details;
};

const getJson = async <T>(path: string, signal?: AbortSignal): Promise<T> => {
  const response = await fetch(`${POKEAPI_BASE_URL}${path}`, { signal });
  if (!response.ok) {
    throw new Error(`PokeAPI request failed with status ${response.status}`);
  }
  return (await response.json()) as T;
};

export type { PokemonIndexEntry } from '@/content/pokemon';

const CANONICAL_TYPES = [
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

const MAX_SPECIES_ID = 10000;

let indexCache: PokemonIndexEntry[] | null = null;
let typeMapCache: PokemonTypeMap | null = null;

export const clearPokemonIndexCache = (): void => {
  indexCache = null;
};

export const clearPokemonTypeMapCache = (): void => {
  typeMapCache = null;
};

const idFromUrl = (url: string): number | null => {
  const match = /\/(\d+)\/?$/.exec(url);
  return match ? Number(match[1]) : null;
};

export const fetchPokemonIndex = async (signal?: AbortSignal): Promise<PokemonIndexEntry[]> => {
  if (indexCache) {
    return indexCache;
  }

  const body = await getJson<{ results?: { name: string; url: string }[] }>(
    '/pokemon-species?limit=2000',
    signal
  );

  const entries: PokemonIndexEntry[] = [];
  for (const result of body.results ?? []) {
    const id = idFromUrl(result.url);
    if (id !== null) {
      entries.push({ id, name: humanize(result.name), slug: result.name });
    }
  }
  entries.sort((a, b) => a.id - b.id);

  indexCache = entries;
  return entries;
};

export const fetchPokemonTypeMap = async (signal?: AbortSignal): Promise<PokemonTypeMap> => {
  if (typeMapCache) {
    return typeMapCache;
  }

  const responses = await Promise.all(
    CANONICAL_TYPES.map(type =>
      getJson<{ pokemon?: { slot: number; pokemon: { url: string } }[] }>(`/type/${type}`, signal)
    )
  );

  const collected = new Map<number, { slot: number; order: number; type: PokemonType }[]>();
  responses.forEach((response, order) => {
    const type = humanize(CANONICAL_TYPES[order]) as PokemonType;
    for (const member of response.pokemon ?? []) {
      const id = idFromUrl(member.pokemon.url);
      if (id === null || id > MAX_SPECIES_ID) {
        continue;
      }
      const list = collected.get(id) ?? [];
      list.push({ slot: member.slot, order, type });
      collected.set(id, list);
    }
  });

  const map: PokemonTypeMap = new Map();
  collected.forEach((list, id) => {
    list.sort((a, b) => a.slot - b.slot || a.order - b.order);
    map.set(
      id,
      list.map(item => item.type)
    );
  });

  typeMapCache = map;
  return map;
};

export const fetchPokemonDetails = async (
  id: number,
  signal?: AbortSignal
): Promise<PokemonDetails> => {
  const cached = cache.get(id);
  if (cached) {
    return cached;
  }

  const [pokemon, species] = await Promise.all([
    getJson<PokemonResponse>(`/pokemon/${id}`, signal),
    getJson<SpeciesResponse>(`/pokemon-species/${id}`, signal),
  ]);

  const details = mapPokemonDetails(pokemon, species);
  cache.set(id, details);
  return details;
};
