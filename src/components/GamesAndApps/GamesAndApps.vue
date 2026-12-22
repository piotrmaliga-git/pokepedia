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
        <GamesAndAppsTabs />
      </div>
      <div
        v-reveal="120"
        class="mt-10 lg:mt-0">
        <iframe
          class="mx-auto h-64 w-full rounded-xl border-4 border-pokeball-band shadow-xl sm:h-96 lg:max-w-xl"
          src="https://www.youtube-nocookie.com/embed/SWtDeeXtMZM"
          :title="t('games.videoTitle')"
          loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen></iframe>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import GamesAndAppsTabs from '@components/GamesAndApps/GamesAndAppsTabs.vue';
import SectionTitle from '@shared/SectionTitle/SectionTitle.vue';

import { useI18n } from 'vue-i18n';
import { vReveal } from '@/directives/reveal';

const { t } = useI18n();
</script>
