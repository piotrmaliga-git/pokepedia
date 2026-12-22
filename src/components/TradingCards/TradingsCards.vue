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

      <ul class="mt-10 grid gap-6 md:grid-cols-3">
        <li
          v-for="(type, index) in cardTypes"
          :key="type.id"
          v-reveal="index * 80"
          class="card p-6">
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

      <div
        v-reveal
        class="mx-auto mt-12 max-w-screen-md text-gray-600 dark:text-gray-300 sm:text-lg">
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
        <i18n-t
          keypath="tcg.outro"
          tag="p"
          class="mt-6 text-base"
          scope="global">
          <template #link>
            <a
              href="https://www.pokemon.com/us/pokemon-tcg"
              target="_blank"
              rel="noopener noreferrer"
              class="font-medium text-pokeball-red-dark underline underline-offset-2 hover:text-pokeball-red-deep dark:text-pokeball-red-light dark:hover:text-white"
              >{{ t('tcg.outroLink')
              }}<span class="sr-only"> {{ t('common.opensInNewTab') }}</span></a
            >
          </template>
        </i18n-t>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import SectionTitle from '@shared/SectionTitle/SectionTitle.vue';

import { Icon } from '@iconify/vue';
import { useI18n } from 'vue-i18n';
import { vReveal } from '@/directives/reveal';

const { t } = useI18n();

const cardTypes = [
  { id: 'pokemon', icon: 'mdi:paw' },
  { id: 'trainer', icon: 'mdi:account-tie' },
  { id: 'energy', icon: 'mdi:lightning-bolt' },
] as const;

const steps = ['collect', 'build', 'play'] as const;
</script>
