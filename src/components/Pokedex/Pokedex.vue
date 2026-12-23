<template>
  <section
    id="pokedex"
    class="bg-white dark:bg-gray-800/40">
    <div class="mx-auto max-w-screen-2xl px-4 py-12 lg:px-6 lg:py-20 xl:px-8">
      <div
        v-reveal
        class="mx-auto max-w-screen-md">
        <SectionTitle centered>{{ t('nav.pokedex') }}</SectionTitle>
        <p class="mb-8 text-center text-gray-600 dark:text-gray-300 sm:text-lg">
          {{ t('pokedex.intro') }}
        </p>

        <p
          v-if="!authReady || (user && savedStatus === 'loading')"
          class="mb-4 text-center text-sm text-gray-600 dark:text-gray-300">
          {{ t('pokedex.saved.loading') }}
        </p>
        <p
          v-else-if="!user"
          class="mb-4 text-center text-sm text-gray-600 dark:text-gray-300">
          {{ t('pokedex.saved.signIn') }}
        </p>
        <div
          v-else-if="savedStatus === 'error'"
          role="alert"
          class="mb-4 flex flex-wrap items-center justify-center gap-3 text-center text-sm text-gray-900 dark:text-white">
          <span>{{ t('pokedex.saved.loadError') }}</span>
          <button
            type="button"
            class="min-h-11 rounded-lg bg-pokeball-red-dark px-4 py-2 text-white"
            @click="retrySaved">
            {{ t('pokedex.saved.retry') }}
          </button>
        </div>
        <Notification
          v-if="user && savedWriteError"
          dismissible
          @dismiss="clearWriteError">
          {{ t('pokedex.saved.writeError') }}
        </Notification>
        <Notification
          v-if="user && savedNotice"
          kind="success"
          dismissible
          @dismiss="clearLastAction">
          {{ savedNotice }}
        </Notification>

        <form
          role="search"
          class="space-y-4"
          @submit.prevent>
          <div>
            <label
              for="pokedex-search"
              class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
              >{{ t('pokedex.search.label') }}</label
            >
            <div class="relative">
              <Icon
                icon="mdi:magnify"
                width="20"
                height="20"
                class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
                aria-hidden="true" />
              <input
                id="pokedex-search"
                v-model="query"
                type="search"
                autocomplete="off"
                class="block min-h-11 w-full rounded-lg border border-gray-300 bg-gray-50 p-4 pl-10 text-sm text-gray-900 placeholder:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-gray-300"
                :placeholder="t('pokedex.search.placeholder')" />
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                for="pokedex-type"
                class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >{{ t('pokedex.filter.label') }}</label
              >
              <select
                id="pokedex-type"
                v-model="selectedType"
                :disabled="typeStatus !== 'success'"
                :aria-describedby="typeStatus === 'success' ? undefined : 'pokedex-type-status'"
                :class="selectClass">
                <option :value="null">{{ t('pokedex.filter.all') }}</option>
                <option
                  v-for="type in POKEMON_TYPES"
                  :key="type"
                  :value="type">
                  {{ t(`pokedex.types.${type}`) }}
                </option>
              </select>
            </div>
            <div>
              <label
                for="pokedex-sort"
                class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >{{ t('pokedex.sort.label') }}</label
              >
              <select
                id="pokedex-sort"
                v-model="sort"
                :class="selectClass">
                <option
                  v-for="option in POKEMON_SORTS"
                  :key="option"
                  :value="option">
                  {{ t(`pokedex.sort.options.${option}`) }}
                </option>
              </select>
            </div>
            <div>
              <label
                for="pokedex-page-size"
                class="mb-2 block text-sm font-medium text-gray-900 dark:text-white"
                >{{ t('pokedex.pageSize.label') }}</label
              >
              <select
                id="pokedex-page-size"
                v-model.number="pageSize"
                :class="selectClass">
                <option
                  v-for="size in POKEMON_PAGE_SIZES"
                  :key="size"
                  :value="size">
                  {{ size }}
                </option>
              </select>
            </div>
          </div>
        </form>

        <p
          v-if="typeStatus === 'loading'"
          id="pokedex-type-status"
          class="mt-3 text-center text-sm text-gray-600 dark:text-gray-300">
          {{ t('pokedex.filter.loading') }}
        </p>
        <div
          v-else-if="typeStatus === 'error'"
          id="pokedex-type-status"
          role="alert"
          class="mt-3 flex flex-wrap items-center justify-center gap-3 text-center text-sm text-gray-900 dark:text-white">
          <span>{{ t('pokedex.filter.error') }}</span>
          <button
            type="button"
            class="min-h-11 rounded-lg bg-pokeball-red-dark px-4 py-2 text-sm font-medium text-white hover:bg-pokeball-red-deep"
            @click="loadTypes">
            {{ t('pokedex.filter.retry') }}
          </button>
        </div>
      </div>
      <div
        v-if="indexStatus === 'error'"
        role="alert"
        class="mx-auto mt-8 max-w-screen-md space-y-4 text-center">
        <p class="text-gray-900 dark:text-white">
          {{ t('pokedex.indexError') }}
        </p>
        <button
          type="button"
          class="min-h-11 rounded-lg bg-pokeball-red-dark px-5 py-2.5 text-sm font-medium text-white hover:bg-pokeball-red-deep"
          @click="loadIndex">
          {{ t('common.tryAgain') }}
        </button>
      </div>

      <template v-else>
        <p
          ref="statusRef"
          tabindex="-1"
          class="mt-8 scroll-mt-24 text-center text-sm text-gray-600 focus:outline-none dark:text-gray-300"
          role="status">
          {{ resultsLabel }}
        </p>

        <PokemonList
          :pokemon="visiblePokemon"
          :busy="indexStatus === 'loading'"
          :can-save="Boolean(user)"
          :saved-ready="savedStatus === 'ready'"
          :saved-ids="savedIds"
          :pending-ids="pendingIds"
          class="mt-6"
          @select="openDetails"
          @toggle-saved="toggleSaved" />

        <div class="mt-8">
          <PokemonPagination
            :page="currentPage"
            :page-count="pageCount"
            @change="goToPage" />
        </div>
      </template>

      <PokemonDetailsModal
        :pokemon="selected"
        @close="closeDetails" />
    </div>
  </section>
</template>

<script setup lang="ts">
import PokemonDetailsModal from '@components/Pokedex/PokemonDetailsModal.vue';
import PokemonList from '@components/Pokedex/PokemonList.vue';
import PokemonPagination from '@components/Pokedex/PokemonPagination.vue';
import SectionTitle from '@shared/SectionTitle/SectionTitle.vue';
import Notification from '@shared/Notification/Notification.vue';

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Icon } from '@iconify/vue';
import { useI18n } from 'vue-i18n';
import { vReveal } from '@/directives/reveal';
import {
  DEFAULT_POKEMON_PAGE_SIZE,
  POKEMON_PAGE_SIZES,
  POKEMON_SORTS,
  POKEMON_TYPES,
  clampPage,
  filterPokemon,
  getPageCount,
  paginate,
  parsePokemonPageSize,
  sortPokemon,
  type PokemonCard,
  type PokemonIndexEntry,
  type PokemonPageSize,
  type PokemonSort,
  type PokemonType,
  type PokemonTypeMap,
} from '@/content/pokemon';
import { fetchPokemonIndex, fetchPokemonTypeMap } from '@/services/pokeapi';
import { prefersReducedMotion } from '@/utils/motion';
import { useSavedPokemon } from '@/composables/useSavedPokemon';

const PAGE_SIZE_STORAGE_KEY = 'pokedex.pageSize';

type LoadStatus = 'loading' | 'error' | 'success';

function readStoredPageSize(): PokemonPageSize {
  try {
    return parsePokemonPageSize(globalThis.localStorage?.getItem(PAGE_SIZE_STORAGE_KEY));
  } catch {
    return DEFAULT_POKEMON_PAGE_SIZE;
  }
}

const { t, locale } = useI18n();
const {
  user,
  isReady: authReady,
  savedIds,
  pendingIds,
  status: savedStatus,
  writeError: savedWriteError,
  lastAction,
  clearWriteError,
  clearLastAction,
  toggle: toggleSaved,
  retry: retrySaved,
} = useSavedPokemon();

const selectClass =
  'block min-h-11 w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-gray-900 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-600 dark:bg-gray-700 dark:text-white';

const query = ref('');
const selectedType = ref<PokemonType | null>(null);
const sort = ref<PokemonSort>('number-asc');
const page = ref(1);
const pageSize = ref<PokemonPageSize>(readStoredPageSize());
const selected = ref<PokemonIndexEntry | null>(null);
const index = ref<PokemonIndexEntry[]>([]);
const typeMap = ref<PokemonTypeMap | null>(null);
const indexStatus = ref<LoadStatus>('loading');
const typeStatus = ref<LoadStatus>('loading');
const statusRef = ref<HTMLElement | null>(null);

let trigger: HTMLElement | null = null;
let indexController: AbortController | null = null;
let typeController: AbortController | null = null;

const savedNotice = computed(() => {
  if (!lastAction.value) return '';
  const name =
    index.value.find(entry => entry.id === lastAction.value?.id)?.name ??
    t('myPokedex.unknown', { number: `#${lastAction.value.id}` });
  return t(lastAction.value.saved ? 'pokedex.saved.addedNotice' : 'pokedex.saved.removedNotice', {
    name,
  });
});

const openDetails = (pokemon: PokemonCard, event: MouseEvent) => {
  trigger = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
  selected.value = pokemon;
};

const closeDetails = async () => {
  selected.value = null;
  await nextTick();
  trigger?.focus();
  trigger = null;
};

const loadIndex = async () => {
  indexController?.abort();
  const current = new AbortController();
  indexController = current;
  indexStatus.value = 'loading';

  try {
    const result = await fetchPokemonIndex(current.signal);
    if (current.signal.aborted) {
      return;
    }
    index.value = result;
    indexStatus.value = 'success';
  } catch {
    if (current.signal.aborted) {
      return;
    }
    indexStatus.value = 'error';
  }
};

const loadTypes = async () => {
  typeController?.abort();
  const current = new AbortController();
  typeController = current;
  typeStatus.value = 'loading';

  try {
    const result = await fetchPokemonTypeMap(current.signal);
    if (current.signal.aborted) {
      return;
    }
    typeMap.value = result;
    typeStatus.value = 'success';
  } catch {
    if (current.signal.aborted) {
      return;
    }
    typeStatus.value = 'error';
  }
};

onMounted(() => {
  void loadIndex();
  void loadTypes();
});

onBeforeUnmount(() => {
  indexController?.abort();
  typeController?.abort();
});

const filtered = computed(() =>
  sortPokemon(
    filterPokemon(index.value, query.value, selectedType.value, typeMap.value),
    sort.value,
    locale.value
  )
);
const pageCount = computed(() => getPageCount(filtered.value.length, pageSize.value));
const currentPage = computed(() => clampPage(page.value, pageCount.value));

const visiblePokemon = computed<PokemonCard[]>(() =>
  paginate(filtered.value, currentPage.value, pageSize.value).map(entry => {
    const types = typeMap.value?.get(entry.id);
    return types ? { ...entry, types } : entry;
  })
);

watch([query, selectedType, sort, pageSize], () => {
  page.value = 1;
});

watch(pageSize, value => {
  try {
    globalThis.localStorage?.setItem(PAGE_SIZE_STORAGE_KEY, String(value));
  } catch {
    return;
  }
});

const goToPage = async (next: number) => {
  page.value = clampPage(next, pageCount.value);
  await nextTick();
  const status = statusRef.value;
  if (!status) {
    return;
  }
  status.focus({ preventScroll: true });
  status.scrollIntoView?.({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
};

const resultsLabel = computed(() => {
  if (indexStatus.value === 'loading') {
    return t('pokedex.status.loading');
  }
  const total = filtered.value.length;
  if (total === 0) {
    return t('pokedex.status.empty');
  }
  const start = (currentPage.value - 1) * pageSize.value + 1;
  const end = Math.min(total, currentPage.value * pageSize.value);
  return t('pokedex.status.showing', { start, end, total }, total);
});
</script>
