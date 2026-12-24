<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    focusable="false"
    :data-variant="variant"
    :role="title ? 'img' : undefined"
    :aria-label="title || undefined"
    :aria-hidden="title ? undefined : 'true'">
    <title v-if="title">{{ title }}</title>
    <template v-if="variant !== 'color'">
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-width="2" />
      <path
        fill="currentColor"
        d="M2.05 11A10 10 0 0 1 21.95 11H15.87A4 4 0 0 0 8.13 11Z" />
      <path
        stroke="currentColor"
        stroke-width="2"
        d="M2 12h6M16 12h6" />
      <circle
        cx="12"
        cy="12"
        r="3"
        stroke="currentColor"
        stroke-width="2" />
    </template>
    <template v-else>
      <path
        data-part="top"
        class="fill-pokeball-red"
        d="M1.5 12a10.5 10.5 0 0 1 21 0Z" />
      <path
        data-part="bottom"
        class="fill-pokeball-white"
        d="M1.5 12a10.5 10.5 0 0 0 21 0Z" />
      <path
        data-part="band"
        class="stroke-pokeball-band"
        stroke-width="2"
        d="M1.5 12h21" />
      <circle
        data-part="outline"
        class="stroke-pokeball-band"
        cx="12"
        cy="12"
        r="10.5"
        stroke-width="1.5" />
      <circle
        data-part="button-ring"
        class="fill-pokeball-white stroke-pokeball-band"
        cx="12"
        cy="12"
        r="3.75"
        stroke-width="1.75" />
      <circle
        data-part="button"
        class="fill-pokeball-white stroke-pokeball-band"
        cx="12"
        cy="12"
        r="1.75"
        stroke-width="0.75" />
    </template>
  </svg>
</template>

<script setup lang="ts">
import type { PokeballProps } from '@/common/types/components';
withDefaults(defineProps<PokeballProps>(), {
  title: '',
  variant: 'mono',
});
</script>
