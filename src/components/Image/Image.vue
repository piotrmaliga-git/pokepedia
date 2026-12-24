<template>
  <figure>
    <img
      :class="imgClass"
      :alt="alt"
      :src="src" />
    <figcaption v-if="figcaption">{{ figcaption }}</figcaption>
  </figure>
</template>

<script setup lang="ts">
import type { ImageProps } from '@/common/types/components';

defineProps<ImageProps>();
</script>
