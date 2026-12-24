<template>
  <section
    id="faq"
    class="bg-white dark:bg-gray-800/40">
    <div class="mx-auto max-w-screen-md px-4 py-12 lg:px-6 lg:py-20">
      <div v-reveal>
        <SectionTitle centered>{{ t('faq.title') }}</SectionTitle>
        <div
          class="mt-8 divide-y divide-gray-200 border-y border-gray-200 dark:divide-gray-700 dark:border-gray-700">
          <div
            v-for="(id, index) in items"
            :key="id">
            <h3>
              <button
                :id="`faq-question-${index}`"
                type="button"
                class="flex w-full items-center justify-between gap-4 rounded-md p-5 text-left font-medium text-gray-900 hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800"
                :aria-expanded="openIndex === index"
                :aria-controls="`faq-answer-${index}`"
                @click="toggle(index)">
                <span>{{ t(`faq.items.${id}.question`) }}</span>
                <Icon
                  icon="mdi:chevron-down"
                  width="24"
                  height="24"
                  class="shrink-0 motion-safe:transition-transform motion-safe:duration-300"
                  :class="openIndex === index ? 'rotate-180' : ''"
                  aria-hidden="true" />
              </button>
            </h3>
            <div
              :id="`faq-answer-${index}`"
              role="region"
              :aria-labelledby="`faq-question-${index}`"
              data-test="faq-answer"
              class="grid motion-safe:transition-[grid-template-rows,opacity,visibility] motion-safe:duration-300 motion-safe:ease-out"
              :class="
                openIndex === index
                  ? 'grid-rows-[1fr] opacity-100'
                  : 'invisible grid-rows-[0fr] opacity-0'
              ">
              <div class="overflow-hidden">
                <p class="px-5 pb-5 text-gray-600 dark:text-gray-300">
                  {{ t(`faq.items.${id}.answer`, { count: DEFAULT_POKEMON_PAGE_SIZE }) }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import SectionTitle from '@/components/SectionTitle/SectionTitle.vue';

import { ref } from 'vue';
import { Icon } from '@iconify/vue';
import { useI18n } from 'vue-i18n';
import { vReveal } from '@/directives/reveal/reveal';
import { DEFAULT_POKEMON_PAGE_SIZE } from '@/common/constants/pokemon';

const { t } = useI18n();

const items = ['what', 'official', 'pokemon', 'pokedex', 'free', 'languages', 'contact'] as const;

const openIndex = ref<number | null>(0);

const toggle = (index: number): void => {
  openIndex.value = openIndex.value === index ? null : index;
};
</script>
