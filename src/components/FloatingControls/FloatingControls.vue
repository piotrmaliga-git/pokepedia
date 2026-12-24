<template>
  <div
    class="pointer-events-none fixed bottom-5 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-10 sm:right-10">
    <ScrollToTopButton />
    <FloatingButton
      v-if="route.name === 'home'"
      data-test="pokedex-toggle"
      :label="$t('nav.myPokedex')"
      aria-controls="saved-pokedex-panel"
      aria-haspopup="dialog"
      :aria-expanded="open"
      @click="open = true">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="size-7 stroke-pokeball-band sm:size-8"
        aria-hidden="true"
        focusable="false">
        <rect
          x="4.5"
          y="1"
          width="15"
          height="22"
          rx="2.5"
          class="fill-pokeball-red" />
        <path d="M4.5 8.5H12l3-2h4.5" />
        <circle
          cx="8.5"
          cy="5"
          r="2"
          class="fill-pokeball-white" />
        <rect
          x="7"
          y="10"
          width="10"
          height="7"
          rx="1"
          class="fill-pokeball-white" />
        <rect
          x="9"
          y="12"
          width="6"
          height="3"
          rx=".3"
          class="fill-pokeball-band"
          stroke="none" />
        <circle
          cx="8"
          cy="20"
          r="1.3"
          class="fill-pokeball-white" />
        <path d="M15.5 18.5v3M14 20h3" />
      </svg>
    </FloatingButton>
  </div>
  <SidePanel
    v-if="open && route.name === 'home'"
    id="saved-pokedex-panel"
    :title="$t('nav.myPokedex')"
    @close="open = false">
    <p
      v-if="!isReady"
      role="status"
      class="mt-6">
      {{ $t('pokedex.saved.loading') }}
    </p>
    <SavedPokemonCollection
      v-else-if="user"
      compact
      @browse="open = false" />
    <div
      v-else
      class="mt-6 space-y-4">
      <p>{{ $t('pokedex.saved.signIn') }}</p>
      <router-link
        to="/signin"
        class="btn-primary inline-flex min-h-11 items-center"
        @click="open = false">
        {{ $t('nav.signIn') }}
      </router-link>
    </div>
  </SidePanel>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import FloatingButton from '@/components/FloatingButton/FloatingButton.vue';
import ScrollToTopButton from '@/components/ScrollToTopButton/ScrollToTopButton.vue';
import SidePanel from '@/components/SidePanel/SidePanel.vue';
import SavedPokemonCollection from '@/components/SavedPokemonCollection/SavedPokemonCollection.vue';
import { useAuth } from '@/composables/useAuth/useAuth';

const open = ref(false);
const { user, isReady } = useAuth();
const route = useRoute();
watch(
  () => route?.fullPath,
  () => (open.value = false)
);
</script>
