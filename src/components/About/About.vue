<template>
  <section
    id="about"
    class="bg-theme-light dark:bg-theme-dark">
    <div class="mx-auto max-w-screen-2xl px-4 py-12 lg:px-6 lg:py-20 xl:px-8">
      <div class="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <div
          v-reveal
          class="relative overflow-hidden rounded-3xl bg-gray-900 p-7 text-white sm:p-10 lg:col-span-5 lg:p-10">
          <Pokeball
            class="pointer-events-none absolute -bottom-16 -right-16 size-64 text-white/5 sm:size-80" />
          <div class="relative">
            <h2 class="max-w-md text-3xl font-extrabold tracking-tight sm:text-4xl">
              {{ t('about.title') }}
            </h2>
            <div class="mt-6 max-w-lg space-y-4 leading-relaxed text-gray-300 sm:text-lg">
              <p>{{ t('about.intro') }}</p>
              <p>{{ t('about.franchise') }}</p>
            </div>
          </div>
        </div>

        <ul class="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          <li
            v-for="(feature, index) in features"
            :key="feature.id"
            v-reveal="index * 80">
            <a
              :href="feature.href"
              class="group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-colors hover:border-pokeball-red-dark dark:border-gray-700 dark:bg-gray-800 dark:hover:border-pokeball-red-light">
              <div class="mb-5 flex items-center justify-between gap-4">
                <span
                  class="inline-flex size-12 items-center justify-center rounded-2xl bg-red-50 text-pokeball-red-dark dark:bg-red-950 dark:text-pokeball-red-light">
                  <Icon
                    :icon="feature.icon"
                    width="24"
                    height="24"
                    aria-hidden="true" />
                </span>
                <Icon
                  icon="mdi:arrow-top-right"
                  width="22"
                  height="22"
                  class="text-gray-400 transition-transform group-hover:text-pokeball-red-dark motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1 dark:group-hover:text-pokeball-red-light"
                  aria-hidden="true" />
              </div>
              <h3 class="mb-2 text-xl font-bold text-gray-900 dark:text-white">
                {{ t(`about.features.${feature.id}.title`) }}
              </h3>
              <p class="leading-relaxed text-gray-600 dark:text-gray-300">
                {{ t(`about.features.${feature.id}.text`) }}
              </p>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import Pokeball from '@/components/Pokeball/Pokeball.vue';

import { Icon } from '@iconify/vue';
import { useI18n } from 'vue-i18n';
import { vReveal } from '@/directives/reveal/reveal';

const { t } = useI18n();

const features = [
  { id: 'pokedex', icon: 'mdi:book-open-variant', href: '#pokedex' },
  { id: 'games', icon: 'mdi:gamepad-variant', href: '#gamesAndApps' },
  { id: 'tcg', icon: 'mdi:cards', href: '#tradingCards' },
  { id: 'news', icon: 'mdi:newspaper-variant-outline', href: '#news' },
] as const;
</script>
