<template>
  <svg
    viewBox="0 0 640 360"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    class="aspect-video w-full rounded-lg"
    :class="palette">
    <rect
      width="640"
      height="360"
      fill="currentColor"
      opacity=".18" />
    <circle
      cx="525"
      cy="72"
      r="90"
      fill="white"
      opacity=".22" />
    <path
      d="M0 245 Q120 130 260 250 T640 210 V360 H0Z"
      fill="currentColor"
      opacity=".18" />
    <path
      d="M0 310 Q170 210 310 300 T640 275 V360 H0Z"
      fill="currentColor"
      opacity=".22" />
    <circle
      cx="320"
      cy="175"
      r="106"
      fill="white"
      opacity=".8" />
    <g
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="12">
      <template v-if="variant === 0 || variant === 4">
        <circle
          cx="320"
          cy="175"
          r="64" />
        <path d="M257 175h42m42 0h42" />
        <circle
          cx="320"
          cy="175"
          r="21" />
      </template>
      <template v-else-if="variant === 1 || variant === 5">
        <rect
          x="270"
          y="110"
          width="100"
          height="135"
          rx="12"
          transform="rotate(8 320 177)" />
        <path d="m295 184 25-43 25 43-25 23z" />
      </template>
      <template v-else-if="variant === 2">
        <path
          d="M270 201V151a25 25 0 0 1 25-25h50a25 25 0 0 1 25 25v50a16 16 0 0 1-27 12l-14-12h-18l-14 12a16 16 0 0 1-27-12Z" />
        <path d="M289 164h24m-12-12v24m41-11h1m13 12h1" />
      </template>
      <template v-else>
        <path d="M320 115v120m-56-95q28-16 56 3 28-19 56-3v86q-28-16-56 3-28-19-56-3z" />
      </template>
    </g>
  </svg>
</template>

<script setup lang="ts">
import type { NewsArtProps } from '@/common/types/components';
import { computed } from 'vue';

const props = defineProps<NewsArtProps>();
const palettes = [
  'bg-sky-200 text-sky-800',
  'bg-amber-200 text-amber-800',
  'bg-violet-200 text-violet-800',
  'bg-emerald-200 text-emerald-800',
  'bg-rose-200 text-rose-800',
  'bg-cyan-200 text-cyan-800',
];
const palette = computed(() => palettes[props.variant % palettes.length]);
</script>
