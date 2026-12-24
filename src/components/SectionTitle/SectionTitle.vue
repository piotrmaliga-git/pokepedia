<template>
  <div :class="centered ? 'text-center' : ''">
    <h2
      class="mb-4 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
      <slot />
    </h2>
  </div>
</template>

<script setup lang="ts">
import type { SectionTitleProps } from '@/common/types/components';
withDefaults(defineProps<SectionTitleProps>(), {
  centered: false,
});
</script>
