<template>
  <ul
    class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,max(9rem,calc((100%_-_3*0.75rem)/4))),1fr))] gap-3 sm:grid-cols-[repeat(auto-fill,minmax(min(100%,max(9rem,calc((100%_-_3*1rem)/4))),1fr))] sm:gap-4"
    :aria-busy="busy ? 'true' : undefined">
    <li
      v-for="entry in pokemon"
      :key="entry.id"
      class="card lift relative flex min-w-0 flex-col items-center justify-center border-gray-300 bg-gray-100 p-3 text-center hover:shadow-lg dark:border-gray-700 dark:bg-gray-800 sm:p-4">
      <div class="mb-2 flex size-24 items-center justify-center sm:size-28">
        <Pokeball
          v-if="failed.has(entry.id)"
          class="size-16 text-gray-400 dark:text-gray-500"
          data-test="pokemon-fallback" />
        <img
          v-else
          class="size-24 object-contain sm:size-28"
          :src="spriteUrl(entry.id)"
          :alt="t('pokedex.card.artworkAlt', { name: entry.name })"
          width="112"
          height="112"
          loading="lazy"
          decoding="async"
          @error="failed.add(entry.id)" />
      </div>
      <h3 class="max-w-full break-words text-lg font-bold text-gray-900 dark:text-white">
        <button
          type="button"
          :aria-label="t('pokedex.card.showDetails', { name: entry.name })"
          aria-haspopup="dialog"
          class="cursor-pointer after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-pokeball-red-dark dark:focus-visible:after:outline-pokeball-red-light"
          @click="emit('select', entry, $event)">
          {{ entry.name }}
        </button>
      </h3>
      <p class="py-1 text-sm text-gray-600 dark:text-gray-300">
        {{ formatPokedexNumber(entry.id) }}
      </p>
      <p
        v-if="entry.types?.length"
        class="flex flex-wrap justify-center gap-1.5 text-xs font-medium sm:text-sm">
        <span
          v-for="type in entry.types"
          :key="type"
          class="rounded-md px-2 py-0.5"
          :style="{ backgroundColor: TYPE_COLORS[type].bg, color: TYPE_COLORS[type].text }"
          >{{ t(`pokedex.types.${type}`) }}</span
        >
      </p>
      <button
        v-if="canSave"
        type="button"
        class="relative z-10 mt-3 min-h-11 rounded-lg border border-gray-500 px-3 py-2 text-sm font-medium text-gray-900 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-400 dark:text-white"
        :aria-label="t('pokedex.saved.save', { name: entry.name })"
        :aria-pressed="savedIds?.has(entry.id) ? 'true' : 'false'"
        :disabled="!savedReady || pendingIds?.has(entry.id)"
        @click="emit('toggle-saved', entry.id)">
        {{ t(savedIds?.has(entry.id) ? 'pokedex.saved.saved' : 'pokedex.saved.saveButton') }}
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import Pokeball from '@shared/Pokeball/Pokeball.vue';
import { TYPE_COLORS, formatPokedexNumber, spriteUrl, type PokemonCard } from '@/content/pokemon';

defineProps<{
  pokemon: PokemonCard[];
  busy?: boolean;
  canSave?: boolean;
  savedReady?: boolean;
  savedIds?: Set<number>;
  pendingIds?: Set<number>;
}>();

const emit = defineEmits<{
  (e: 'select', pokemon: PokemonCard, event: MouseEvent): void;
  (e: 'toggle-saved', id: number): void;
}>();

const { t } = useI18n();

const failed = reactive(new Set<number>());
</script>
