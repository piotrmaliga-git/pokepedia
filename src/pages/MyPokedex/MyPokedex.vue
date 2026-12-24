<template>
  <main
    id="main-content"
    tabindex="-1"
    class="min-h-screen bg-theme-light px-4 py-10 focus:outline-none dark:bg-theme-dark sm:px-6 sm:py-16">
    <div class="mx-auto max-w-screen-xl">
      <router-link
        to="/#pokedex"
        class="inline-flex min-h-11 items-center text-sm font-medium text-pokeball-red-dark hover:underline dark:text-pokeball-red-light">
        &larr; {{ $t('myPokedex.back') }}
      </router-link>
      <div class="mt-4 rounded-3xl bg-gray-900 p-7 text-white sm:p-10">
        <h1 class="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {{ $t('myPokedex.title') }}
        </h1>
        <p class="mt-3 text-gray-300 sm:text-lg">{{ $t('myPokedex.intro') }}</p>
      </div>
      <SavedPokemonCollection />
    </div>
  </main>
</template>

<script setup lang="ts">
import { watch } from 'vue';
import { useDark } from '@vueuse/core';
import { useRouter } from 'vue-router';
import SavedPokemonCollection from '@/components/SavedPokemonCollection/SavedPokemonCollection.vue';
import { useAuth } from '@/composables/useAuth/useAuth';

useDark();
const router = useRouter();
const { isReady, user } = useAuth();
watch(
  [isReady, user],
  ([ready, currentUser]) => {
    if (ready && !currentUser)
      void router.replace({ name: 'signin', query: { redirect: '/my-pokedex' } });
  },
  { immediate: true }
);
</script>
