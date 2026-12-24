<template>
  <button
    type="button"
    :aria-label="label"
    :title="label"
    class="wobble pointer-events-auto inline-flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full border-4 border-pokeball-band bg-pokeball-red-dark text-white shadow-lg hover:bg-pokeball-red-deep focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-pokeball-red-light focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-safe:transition-colors dark:border-gray-900 dark:shadow-black/40 dark:focus-visible:ring-offset-gray-900 sm:size-16">
    <slot />
  </button>
</template>

<script setup lang="ts">
import type { FloatingButtonProps } from '@/common/types/components';
defineProps<FloatingButtonProps>();
</script>
