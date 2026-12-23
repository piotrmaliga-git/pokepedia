<template>
  <section
    id="gamesAndApps"
    class="bg-theme-light dark:bg-theme-dark">
    <div
      class="mx-auto max-w-screen-2xl items-center gap-16 px-4 py-12 lg:grid lg:grid-cols-2 lg:px-6 lg:py-20 xl:px-8">
      <div
        v-reveal
        class="text-gray-600 dark:text-gray-300 sm:text-lg">
        <SectionTitle>{{ t('games.title') }}</SectionTitle>
        <p class="mb-6">{{ t('games.intro') }}</p>
        <GamesAndAppsTabs v-model:selected="selectedCategory" />
      </div>
      <div
        v-reveal="120"
        class="mt-10 lg:mt-0">
        <iframe
          class="aspect-video w-full rounded-xl bg-gray-900 shadow-lg"
          :src="`https://www.youtube-nocookie.com/embed/${activeVideo.id}`"
          :title="t(`games.featured.videos.${activeVideo.key}.title`)"
          loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen></iframe>
        <div
          class="mt-4 grid grid-cols-3 gap-2 sm:gap-3"
          :aria-label="t('games.featured.choose')"
          role="group">
          <button
            v-for="(video, category) in videos"
            :key="video.id"
            type="button"
            :aria-pressed="activeVideo.id === video.id"
            :class="
              activeVideo.id === video.id
                ? 'border-pokeball-red-dark bg-white dark:border-pokeball-red-light dark:bg-gray-800'
                : 'border-transparent bg-white/70 hover:bg-white dark:bg-gray-800/60 dark:hover:bg-gray-800'
            "
            class="overflow-hidden rounded-lg border-2 text-left transition-colors"
            @click="selectedCategory = category">
            <img
              :src="`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`"
              alt=""
              loading="lazy"
              class="aspect-video w-full object-cover" />
            <span class="block p-2 text-xs font-semibold text-gray-900 dark:text-white sm:text-sm">
              {{ t(`games.featured.videos.${video.key}.label`) }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import GamesAndAppsTabs from '@components/GamesAndApps/GamesAndAppsTabs.vue';
import SectionTitle from '@shared/SectionTitle/SectionTitle.vue';

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { vReveal } from '@/directives/reveal';

const { t } = useI18n();
const videos = {
  main: { key: 'scarlet', id: 'dAQBo9BGRdA' },
  apps: { key: 'go', id: 'SWtDeeXtMZM' },
  spinoffs: { key: 'snap', id: 'Q2f-ivvGw0U' },
} as const;
const selectedCategory = ref<keyof typeof videos>('main');
const activeVideo = computed(() => videos[selectedCategory.value]);
</script>
