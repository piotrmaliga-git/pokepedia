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
          :src="`${YOUTUBE_EMBED_URL}/${activeVideo.id}`"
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
            v-for="(video, category) in GAME_TRAILERS"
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
              :src="`${YOUTUBE_THUMBNAIL_URL}/${video.id}/mqdefault.jpg`"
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
import GamesAndAppsTabs from '@/components/GamesAndAppsTabs/GamesAndAppsTabs.vue';
import SectionTitle from '@/components/SectionTitle/SectionTitle.vue';

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { vReveal } from '@/directives/reveal/reveal';
import { GAME_TRAILERS } from '@/common/constants/games';
import { YOUTUBE_EMBED_URL, YOUTUBE_THUMBNAIL_URL } from '@/common/references/urls';
import type { GameTabId } from '@/common/types/games';

const { t } = useI18n();
const selectedCategory = ref<GameTabId>('main');
const activeVideo = computed(() => GAME_TRAILERS[selectedCategory.value]);
</script>
