<template>
  <Teleport to="body">
    <Transition
      enter-active-class="motion-safe:transition-opacity motion-safe:duration-200 motion-safe:ease-out"
      leave-active-class="motion-safe:transition-opacity motion-safe:duration-150 motion-safe:ease-in"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0">
      <div
        v-if="pokemon && shown"
        class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-3 dark:bg-gray-900/30 dark:backdrop-blur-sm sm:p-4"
        data-testid="pokemon-backdrop"
        @click.self="emit('close')">
        <div
          ref="panelRef"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          :aria-labelledby="titleId"
          :aria-describedby="bodyId"
          class="max-h-[90dvh] w-full max-w-lg overflow-y-auto overflow-x-hidden rounded-lg border-t-8 border-pokeball-red bg-white shadow-xl dark:bg-gray-800">
          <div
            class="flex items-start justify-between gap-3 border-b border-gray-200 p-4 dark:border-gray-700 sm:p-5">
            <h2
              :id="titleId"
              class="min-w-0 break-words text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
              {{ shown.name }}
              <span class="font-medium text-gray-600 dark:text-gray-300">{{
                formatPokedexNumber(shown.id)
              }}</span>
            </h2>
            <button
              ref="closeRef"
              type="button"
              class="inline-flex shrink-0 items-center rounded-lg bg-transparent p-2 text-gray-600 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white"
              @click="emit('close')">
              <Icon
                icon="ion:close-round"
                width="16"
                height="16"
                aria-hidden="true" />
              <span class="sr-only">{{ t('details.close') }}</span>
            </button>
          </div>

          <div
            :id="bodyId"
            class="space-y-5 p-4 sm:p-6">
            <p
              v-if="status === 'loading'"
              role="status"
              class="py-8 text-center text-gray-600 dark:text-gray-300">
              {{ t('details.loading') }}
            </p>

            <div
              v-else-if="status === 'error'"
              role="alert"
              class="space-y-4 py-6 text-center">
              <p class="text-gray-900 dark:text-white">
                {{ t('details.error', { name: shown.name }) }}
              </p>
              <button
                type="button"
                class="rounded-lg bg-pokeball-red-dark px-5 py-2.5 text-sm font-medium text-white hover:bg-pokeball-red-dark/90"
                @click="retry">
                {{ t('common.tryAgain') }}
              </button>
            </div>

            <template v-else-if="details">
              <div class="flex flex-col items-center text-center">
                <img
                  :src="details.imageUrl"
                  :alt="t('pokedex.card.artworkAlt', { name: details.name })"
                  width="192"
                  height="192"
                  class="size-40 object-contain sm:size-48" />
                <p
                  v-if="details.genus"
                  class="mt-2 text-sm font-medium text-gray-600 dark:text-gray-300">
                  {{ details.genus }}
                </p>
                <ul
                  v-if="details.types.length"
                  :aria-label="t('details.types')"
                  class="mt-3 flex flex-wrap justify-center gap-2 text-sm font-medium">
                  <li
                    v-for="type in details.types"
                    :key="type"
                    class="rounded-md px-2 py-1"
                    :class="typeColor(type) ? '' : 'bg-gray-200 text-gray-900'"
                    :style="typeColor(type)">
                    {{ typeLabel(type) }}
                  </li>
                </ul>
              </div>

              <p
                v-if="details.flavorText"
                class="text-base leading-relaxed text-gray-700 dark:text-gray-300">
                {{ details.flavorText }}
              </p>

              <dl
                v-if="details.height !== undefined || details.weight !== undefined"
                class="grid grid-cols-2 gap-3 text-sm">
                <div
                  v-if="details.height !== undefined"
                  class="rounded-lg bg-gray-50 p-3 dark:bg-gray-700">
                  <dt class="text-gray-600 dark:text-gray-300">{{ t('details.height') }}</dt>
                  <dd class="font-semibold text-gray-900 dark:text-white">
                    {{ details.height }} m
                  </dd>
                </div>
                <div
                  v-if="details.weight !== undefined"
                  class="rounded-lg bg-gray-50 p-3 dark:bg-gray-700">
                  <dt class="text-gray-600 dark:text-gray-300">{{ t('details.weight') }}</dt>
                  <dd class="font-semibold text-gray-900 dark:text-white">
                    {{ details.weight }} kg
                  </dd>
                </div>
              </dl>

              <section v-if="details.abilities.length">
                <h3 class="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                  {{ t('details.abilities') }}
                </h3>
                <ul class="space-y-1 text-gray-700 dark:text-gray-300">
                  <li
                    v-for="ability in details.abilities"
                    :key="ability.name">
                    {{ ability.name }}
                    <span
                      v-if="ability.hidden"
                      class="text-sm text-gray-600 dark:text-gray-300"
                      >{{ t('details.hidden') }}</span
                    >
                  </li>
                </ul>
              </section>

              <section v-if="details.stats.length">
                <h3 class="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                  {{ t('details.baseStats') }}
                </h3>
                <ul class="space-y-2">
                  <li
                    v-for="stat in details.stats"
                    :key="stat.key"
                    class="grid grid-cols-[5rem_2.5rem_1fr] items-center gap-2 text-sm sm:grid-cols-[6rem_3rem_1fr]">
                    <span class="text-gray-700 dark:text-gray-300">{{
                      statLabel(stat.key, stat.label)
                    }}</span>
                    <span class="font-semibold text-gray-900 dark:text-white">{{
                      stat.value
                    }}</span>
                    <span
                      aria-hidden="true"
                      class="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-600">
                      <span
                        class="block h-full rounded-full bg-pokeball-red-dark"
                        :style="{ width: statWidth(stat.value) }"></span>
                    </span>
                  </li>
                </ul>
              </section>
            </template>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { Icon } from '@iconify/vue';
import { useI18n } from 'vue-i18n';
import {
  TYPE_COLORS,
  formatPokedexNumber,
  type PokemonIndexEntry,
  type PokemonType,
} from '@/content/pokemon';
import { fetchPokemonDetails, type PokemonDetails } from '@/services/pokeapi';

const props = defineProps<{ pokemon: PokemonIndexEntry | null }>();
const emit = defineEmits<{ (e: 'close'): void }>();

const uid = `pokemon-details-${useId()}`;
const titleId = `${uid}-title`;
const bodyId = `${uid}-body`;

const MAX_BASE_STAT = 255;
const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

const panelRef = ref<HTMLElement | null>(null);
const closeRef = ref<HTMLButtonElement | null>(null);
const shown = ref<PokemonIndexEntry | null>(null);
const details = ref<PokemonDetails | null>(null);
const status = ref<'loading' | 'error' | 'success'>('loading');

let controller: AbortController | null = null;
let previousOverflow: string | null = null;
let listening = false;

const { t, te } = useI18n();

const typeLabel = (type: string) =>
  te(`pokedex.types.${type}`) ? t(`pokedex.types.${type}`) : type;

const statLabel = (key: string, fallback: string) =>
  te(`pokedex.stats.${key}`) ? t(`pokedex.stats.${key}`) : fallback;

const typeColor = (type: string) => {
  const colors = TYPE_COLORS[type as PokemonType];
  return colors ? { backgroundColor: colors.bg, color: colors.text } : undefined;
};

const statWidth = (value: number) =>
  `${Math.max(0, Math.min(100, (value / MAX_BASE_STAT) * 100))}%`;

const load = async (pokemon: PokemonIndexEntry) => {
  controller?.abort();
  const current = new AbortController();
  controller = current;
  status.value = 'loading';
  details.value = null;

  try {
    const result = await fetchPokemonDetails(pokemon.id, current.signal);
    if (current.signal.aborted) {
      return;
    }
    details.value = result;
    status.value = 'success';
  } catch {
    if (current.signal.aborted) {
      return;
    }
    status.value = 'error';
  }
};

const retry = async () => {
  if (!shown.value) {
    return;
  }
  const request = load(shown.value);
  await nextTick();
  closeRef.value?.focus();
  await request;
};

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
    return;
  }
  if (event.key !== 'Tab' || !panelRef.value) {
    return;
  }

  const focusable = Array.from(panelRef.value.querySelectorAll<HTMLElement>(FOCUSABLE));
  if (focusable.length === 0) {
    event.preventDefault();
    panelRef.value.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;

  if (!panelRef.value.contains(active)) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && (active === first || active === panelRef.value)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
};

const lockScroll = () => {
  if (previousOverflow === null) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  if (!listening) {
    document.addEventListener('keydown', onKeydown);
    listening = true;
  }
};

const unlock = () => {
  if (previousOverflow !== null) {
    document.body.style.overflow = previousOverflow;
    previousOverflow = null;
  }
  if (listening) {
    document.removeEventListener('keydown', onKeydown);
    listening = false;
  }
};

watch(
  () => props.pokemon,
  async pokemon => {
    if (pokemon) {
      const wasOpen = shown.value !== null;
      shown.value = pokemon;
      lockScroll();
      void load(pokemon);
      if (!wasOpen) {
        await nextTick();
        closeRef.value?.focus();
      }
    } else {
      controller?.abort();
      controller = null;
      unlock();
    }
  },
  { immediate: true }
);

onBeforeUnmount(() => {
  controller?.abort();
  unlock();
});
</script>
