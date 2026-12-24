<template>
  <main
    id="main-content"
    tabindex="-1"
    class="bg-theme-light focus:outline-none dark:bg-theme-dark">
    <div class="mx-auto flex min-h-screen max-w-5xl items-center px-4 py-10 sm:px-6">
      <div
        class="grid w-full overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800 md:grid-cols-2">
        <div
          class="relative flex min-h-56 items-center justify-center overflow-hidden bg-gray-900 p-8 md:order-last md:min-h-96"
          aria-hidden="true">
          <Pokeball class="absolute -bottom-24 -right-20 size-72 text-white/5 sm:size-96" />
          <div
            class="relative flex items-center gap-3 text-7xl font-extrabold tracking-tight text-white sm:gap-5 sm:text-8xl">
            <span>4</span>
            <Pokeball
              variant="color"
              class="size-20 drop-shadow-xl sm:size-24" />
            <span>4</span>
          </div>
        </div>
        <div class="flex flex-col items-start justify-center p-8 sm:p-12">
          <h1
            class="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
            {{ $t('notFound.title') }}
          </h1>
          <p class="mt-4 max-w-md text-lg leading-relaxed text-gray-600 dark:text-gray-300">
            {{ $t('notFound.text') }}
          </p>
          <router-link
            to="/"
            class="btn-primary mt-8">
            {{ $t('notFound.back') }}
          </router-link>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { useDark } from '@vueuse/core';
import Pokeball from '@/components/Pokeball/Pokeball.vue';

useDark();
</script>
