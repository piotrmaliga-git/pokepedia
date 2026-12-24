import { MAX_SPECIES_ID, POKEAPI_TYPE_NAMES, STAT_LABELS } from '@/common/constants/pokemon';
import { POKEAPI_BASE_URL } from '@/common/references/urls';
import type {
  PokemonResponse,
  SpeciesListResponse,
  SpeciesResponse,
  TypeResponse,
} from '@/common/types/pokeapi';
import type {
  PokemonDetails,
  PokemonIndexEntry,
  PokemonType,
  PokemonTypeMap,
} from '@/common/types/pokemon';
import {
  getIdFromResourceUrl,
  normalizeFlavorText,
  spriteUrl,
  stripPokemonAccent,
} from '@/common/utils/pokemon';
import { humanize } from '@/common/utils/string';

const cache = new Map<number, PokemonDetails>();

export const clearPokemonCache = (): void => cache.clear();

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

let indexCache: PokemonIndexEntry[] | null = null;
let typeMapCache: PokemonTypeMap | null = null;

export const clearPokemonIndexCache = (): void => {
  indexCache = null;
};

export const clearPokemonTypeMapCache = (): void => {
  typeMapCache = null;
};

export const fetchPokemonIndex = async (signal?: AbortSignal): Promise<PokemonIndexEntry[]> => {
  if (indexCache) {
    return indexCache;
  }

  const body = await getJson<SpeciesListResponse>('/pokemon-species?limit=2000', signal);

  const entries: PokemonIndexEntry[] = [];
  for (const result of body.results ?? []) {
    const id = getIdFromResourceUrl(result.url);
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
    POKEAPI_TYPE_NAMES.map(type => getJson<TypeResponse>(`/type/${type}`, signal))
  );

  const collected = new Map<number, { slot: number; order: number; type: PokemonType }[]>();
  responses.forEach((response, order) => {
    const type = humanize(POKEAPI_TYPE_NAMES[order]) as PokemonType;
    for (const member of response.pokemon ?? []) {
      const id = getIdFromResourceUrl(member.pokemon.url);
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
