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
import type { ImageProps } from '@interfaces/image';

defineProps<ImageProps>();
</script>
