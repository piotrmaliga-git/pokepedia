<template>
  <section
    id="tradingCards"
    class="bg-white dark:bg-gray-800/40">
    <div class="mx-auto max-w-screen-2xl px-4 py-12 lg:px-6 lg:py-20 xl:px-8">
      <div
        v-reveal
        class="mx-auto max-w-screen-md">
        <SectionTitle centered>{{ t('tcg.title') }}</SectionTitle>
        <p class="mb-4 text-center text-gray-600 dark:text-gray-300 sm:text-lg">
          {{ t('tcg.intro') }}
        </p>
      </div>

      <FeaturedCards
        v-reveal
        class="mt-10" />

      <div class="mt-14 grid gap-8 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <h3 class="mb-5 text-2xl font-bold text-gray-900 dark:text-white">
            {{ t('tcg.cardTypes') }}
          </h3>
          <ul class="grid gap-4 sm:grid-cols-3">
            <li
              v-for="(type, index) in cardTypes"
              :key="type.id"
              v-reveal="index * 80"
              class="card border-t-4 border-t-pokeball-red-dark p-5 dark:border-t-pokeball-red-light">
              <span
                class="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-pokeball-band text-white">
                <Icon
                  :icon="type.icon"
                  width="24"
                  height="24"
                  aria-hidden="true" />
              </span>
              <h3 class="mb-2 text-xl font-bold text-gray-900 dark:text-white">
                {{ t(`tcg.cards.${type.id}.title`) }}
              </h3>
              <p class="text-gray-600 dark:text-gray-300">{{ t(`tcg.cards.${type.id}.text`) }}</p>
            </li>
          </ul>
        </div>
        <div
          v-reveal
          class="rounded-2xl bg-gray-100 p-6 text-gray-600 dark:bg-gray-800 dark:text-gray-300 sm:p-8 lg:col-span-5">
          <h3 class="mb-3 text-2xl font-bold text-gray-900 dark:text-white">
            {{ t('tcg.howItWorks') }}
          </h3>
          <ol class="list-decimal space-y-2 pl-5">
            <li
              v-for="step in steps"
              :key="step">
              <strong class="font-semibold text-gray-900 dark:text-white">{{
                t(`tcg.steps.${step}.title`)
              }}</strong>
              {{ t(`tcg.steps.${step}.text`) }}
            </li>
          </ol>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import SectionTitle from '@/components/SectionTitle/SectionTitle.vue';
import FeaturedCards from '@/components/FeaturedCards/FeaturedCards.vue';

import { Icon } from '@iconify/vue';
import { useI18n } from 'vue-i18n';
import { vReveal } from '@/directives/reveal/reveal';

const { t } = useI18n();

const cardTypes = [
  { id: 'pokemon', icon: 'mdi:paw' },
  { id: 'trainer', icon: 'mdi:account-tie' },
  { id: 'energy', icon: 'mdi:lightning-bolt' },
] as const;

const steps = ['collect', 'build', 'play'] as const;
</script>
