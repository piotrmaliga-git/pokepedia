<template>
  <div
    class="relative z-10 h-0"
    aria-hidden="true">
    <span class="absolute inset-x-0 top-0 h-1 -translate-y-1/2 bg-pokeball-red"></span>
    <span
      data-test="pokeball-divider-badge"
      class="absolute left-1/2 top-0 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-pokeball-band bg-pokeball-white shadow-md">
      <Pokeball
        variant="color"
        class="size-10" />
    </span>
  </div>
</template>

<script setup lang="ts">
import Pokeball from '@/components/Pokeball/Pokeball.vue';
</script>
