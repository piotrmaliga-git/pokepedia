<template>
  <section
    class="mx-auto grid w-full max-w-screen-2xl px-4 pb-12 pt-28 lg:grid-cols-12 lg:gap-8 lg:px-6 lg:pb-20 xl:gap-0 xl:px-8">
    <div class="mr-auto place-self-center lg:col-span-7">
      <h1
        class="mb-4 max-w-2xl text-4xl font-extrabold leading-none tracking-tight text-white md:text-5xl xl:text-6xl">
        {{ t('hero.title') }}
      </h1>
      <p class="mb-6 max-w-2xl text-gray-200 md:text-lg lg:mb-8 lg:text-xl">
        {{ t('hero.text') }}
      </p>
      <div class="flex flex-wrap gap-3">
        <a
          href="#pokedex"
          class="btn-primary lift">
          {{ t('hero.browse') }}
          <Icon
            icon="mdi:arrow-right"
            width="20"
            height="20"
            class="ml-2"
            aria-hidden="true" />
        </a>
        <a
          href="#contact"
          class="btn-light lift">
          {{ t('hero.contact') }}
        </a>
      </div>
    </div>
    <div class="relative hidden lg:col-span-5 lg:mt-0 lg:flex lg:items-center lg:justify-center">
      <Pokeball class="absolute size-72 text-white opacity-25 xl:size-80" />
      <img
        class="relative"
        src="@/assets/images/snorlax.png"
        :alt="t('hero.imageAlt')" />
    </div>
  </section>
</template>

<script setup lang="ts">
import Pokeball from '@/components/Pokeball/Pokeball.vue';

import { Icon } from '@iconify/vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
</script>
