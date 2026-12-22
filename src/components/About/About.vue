<template>
  <section
    id="about"
    class="bg-theme-light dark:bg-theme-dark">
    <div class="mx-auto max-w-screen-2xl px-4 py-12 lg:px-6 lg:py-20 xl:px-8">
      <div
        v-reveal
        class="items-center gap-16 lg:grid lg:grid-cols-2">
        <div class="text-gray-600 dark:text-gray-300 sm:text-lg">
          <SectionTitle>{{ t('about.title') }}</SectionTitle>
          <p class="mb-4">{{ t('about.intro') }}</p>
          <p>{{ t('about.franchise') }}</p>
        </div>
        <div
          data-test="about-pokeball-panel"
          class="mt-10 flex items-center justify-center rounded-2xl border border-gray-200 bg-white p-10 shadow-sm dark:border-gray-700 dark:bg-gray-100 lg:mt-0">
          <Pokeball
            variant="color"
            class="wobble size-56 drop-shadow-xl sm:size-64" />
        </div>
      </div>

      <ul class="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <li
          v-for="(feature, index) in features"
          :key="feature.id"
          v-reveal="index * 80"
          class="card p-6">
          <span
            class="mb-4 inline-flex size-11 items-center justify-center rounded-full bg-pokeball-band text-white">
            <Icon
              :icon="feature.icon"
              width="22"
              height="22"
              aria-hidden="true" />
          </span>
          <h3 class="mb-2 text-xl font-bold text-gray-900 dark:text-white">
            {{ t(`about.features.${feature.id}.title`) }}
          </h3>
          <p class="text-gray-600 dark:text-gray-300">
            {{ t(`about.features.${feature.id}.text`, { count: DEFAULT_POKEMON_PAGE_SIZE }) }}
          </p>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import Pokeball from '@shared/Pokeball/Pokeball.vue';
import SectionTitle from '@shared/SectionTitle/SectionTitle.vue';

import { Icon } from '@iconify/vue';
import { useI18n } from 'vue-i18n';
import { vReveal } from '@/directives/reveal';
import { DEFAULT_POKEMON_PAGE_SIZE } from '@/content/pokemon';

const { t } = useI18n();

const features = [
  { id: 'pokedex', icon: 'mdi:book-open-variant' },
  { id: 'games', icon: 'mdi:gamepad-variant' },
  { id: 'tcg', icon: 'mdi:cards' },
  { id: 'contact', icon: 'mdi:email-outline' },
] as const;
</script>
