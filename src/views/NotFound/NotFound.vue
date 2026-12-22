<template>
  <main
    id="main-content"
    tabindex="-1"
    class="bg-theme-light focus:outline-none dark:bg-theme-dark">
    <div
      class="mx-auto flex min-h-screen w-full max-w-screen-2xl items-center justify-center px-4 py-8 lg:px-6 lg:py-16 xl:px-8">
      <div class="mx-auto max-w-screen-sm text-center">
        <div
          class="mb-6 flex items-center justify-center gap-3 text-7xl font-extrabold tracking-tight text-pokeball-red-dark dark:text-pokeball-red-light sm:gap-4 lg:text-9xl"
          aria-hidden="true">
          <span>4</span>
          <Pokeball
            class="wobble size-16 text-pokeball-red-dark dark:text-pokeball-red-light sm:size-20 lg:size-28" />
          <span>4</span>
        </div>
        <h1 class="mb-4 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          {{ $t('notFound.title') }}
        </h1>
        <p class="mb-4 text-lg text-gray-600 dark:text-gray-300">
          {{ $t('notFound.text') }}
        </p>
        <router-link
          to="/"
          class="btn-primary lift my-4 text-sm">
          {{ $t('notFound.back') }}
        </router-link>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import Pokeball from '@shared/Pokeball/Pokeball.vue';
</script>
