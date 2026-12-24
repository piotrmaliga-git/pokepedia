<template>
  <main
    id="main-content"
    tabindex="-1"
    class="min-h-screen bg-theme-light px-4 py-10 focus:outline-none dark:bg-theme-dark sm:px-6 sm:py-16">
    <div class="mx-auto max-w-screen-xl">
      <router-link
        to="/#pokedex"
        class="inline-flex min-h-11 items-center text-sm font-medium text-pokeball-red-dark hover:underline dark:text-pokeball-red-light">
        &larr; {{ t('myPokedex.back') }}
      </router-link>

      <div class="mt-4 rounded-3xl bg-gray-900 p-7 text-white sm:p-10">
        <h1 class="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {{ t('myPokedex.title') }}
        </h1>
        <p class="mt-3 text-gray-300 sm:text-lg">{{ t('myPokedex.intro') }}</p>
      </div>

      <Notification
        v-if="user && writeError"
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
      <p
        v-if="
          !isReady ||
          savedStatus === 'loading' ||
          (savedStatus === 'ready' && indexStatus === 'loading')
        "
        role="status"
        class="mt-8 text-gray-600 dark:text-gray-300">
        {{ t('pokedex.saved.loading') }}
      </p>
      <div
        v-else-if="savedStatus === 'error'"
        role="alert"
        class="mt-8 flex flex-wrap items-center gap-4 text-gray-900 dark:text-white">
        <span>{{ t('pokedex.saved.loadError') }}</span>
        <button
          type="button"
          class="btn-primary min-h-11"
          @click="retrySaved">
          {{ t('pokedex.saved.retry') }}
        </button>
      </div>
      <div
        v-else-if="savedStatus === 'ready' && savedIds.size === 0"
        class="mt-8 rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-800">
        <p class="text-gray-700 dark:text-gray-300">{{ t('myPokedex.empty') }}</p>
        <router-link
          to="/#pokedex"
          class="btn-primary mt-5 inline-flex min-h-11 items-center">
          {{ t('myPokedex.browse') }}
        </router-link>
      </div>
      <template v-else-if="savedStatus === 'ready'">
        <div
          v-if="indexStatus === 'error'"
          role="alert"
          class="mt-8 flex flex-wrap items-center gap-4 text-gray-900 dark:text-white">
          <span>{{ t('myPokedex.detailsError') }}</span>
          <button
            type="button"
            class="btn-primary min-h-11"
            @click="loadIndex">
            {{ t('common.tryAgain') }}
          </button>
        </div>
        <ul class="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          <li
            v-for="pokemon in savedPokemon"
            :key="pokemon.id"
            class="card flex min-w-0 flex-col items-center p-4 text-center">
            <div class="flex size-24 items-center justify-center sm:size-28">
              <Pokeball
                v-if="failedImages.has(pokemon.id)"
                class="size-16 text-gray-400 dark:text-gray-500" />
              <img
                v-else
                :src="spriteUrl(pokemon.id)"
                :alt="t('pokedex.card.artworkAlt', { name: pokemon.name })"
                width="112"
                height="112"
                loading="lazy"
                decoding="async"
                class="size-24 object-contain sm:size-28"
                @error="failedImages.add(pokemon.id)" />
            </div>
            <h2 class="mt-2 max-w-full break-words text-lg font-bold text-gray-900 dark:text-white">
              {{ pokemon.name }}
            </h2>
            <p class="mt-1 text-sm text-gray-600 dark:text-gray-300">
              {{ formatPokedexNumber(pokemon.id) }}
            </p>
            <button
              type="button"
              class="mt-4 min-h-11 rounded-lg border border-gray-500 px-4 py-2 text-sm font-medium text-gray-900 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-400 dark:text-white"
              :aria-label="t('pokedex.saved.remove', { name: pokemon.name })"
              :disabled="pendingIds.has(pokemon.id)"
              @click="toggleSaved(pokemon.id)">
              {{ t('myPokedex.remove') }}
            </button>
          </li>
        </ul>
      </template>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue';
import { useDark } from '@vueuse/core';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useSavedPokemon } from '@/composables/useSavedPokemon/useSavedPokemon';
import { formatPokedexNumber, spriteUrl } from '@/common/utils/pokemon';
import type { PokemonIndexEntry } from '@/common/types/pokemon';
import type { IndexStatus } from '@/common/types/status';
import { fetchPokemonIndex } from '@/services/pokeapi/pokeapi';
import Pokeball from '@/components/Pokeball/Pokeball.vue';
import Notification from '@/components/Notification/Notification.vue';

useDark();
const { t } = useI18n();
const router = useRouter();
const {
  user,
  isReady,
  savedIds,
  pendingIds,
  status: savedStatus,
  writeError,
  lastAction,
  clearWriteError,
  clearLastAction,
  toggle: toggleSaved,
  retry: retrySaved,
} = useSavedPokemon();

const index = ref<PokemonIndexEntry[]>([]);
const indexStatus = ref<IndexStatus>('idle');
const failedImages = reactive(new Set<number>());
let controller: AbortController | null = null;

const loadIndex = async () => {
  controller?.abort();
  const current = new AbortController();
  controller = current;
  indexStatus.value = 'loading';
  try {
    const result = await fetchPokemonIndex(current.signal);
    if (!current.signal.aborted) {
      index.value = result;
      indexStatus.value = 'ready';
    }
  } catch {
    if (!current.signal.aborted) indexStatus.value = 'error';
  }
};

watch(
  [savedStatus, savedIds],
  ([status, ids]) => {
    if (status === 'ready' && ids.size > 0 && indexStatus.value === 'idle') void loadIndex();
  },
  { immediate: true }
);

watch(
  [isReady, user],
  ([ready, currentUser]) => {
    if (ready && !currentUser)
      void router.replace({ name: 'signin', query: { redirect: '/my-pokedex' } });
  },
  { immediate: true }
);

onBeforeUnmount(() => controller?.abort());

const savedPokemon = computed(() => {
  const names = new Map(index.value.map(entry => [entry.id, entry.name]));
  return [...savedIds.value]
    .sort((a, b) => a - b)
    .map(id => ({
      id,
      name: names.get(id) ?? t('myPokedex.unknown', { number: formatPokedexNumber(id) }),
    }));
});

const savedNotice = computed(() => {
  if (!lastAction.value) return '';
  const name =
    index.value.find(entry => entry.id === lastAction.value?.id)?.name ??
    t('myPokedex.unknown', { number: formatPokedexNumber(lastAction.value.id) });
  return t(lastAction.value.saved ? 'pokedex.saved.addedNotice' : 'pokedex.saved.removedNotice', {
    name,
  });
});
</script>
