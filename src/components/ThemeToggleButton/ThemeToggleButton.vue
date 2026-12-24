<template>
  <button
    @click="toggleDark()"
    type="button"
    :aria-label="isDark ? $t('theme.toLight') : $t('theme.toDark')"
    class="theme-btn mr-2 rounded-lg p-2">
    <Icon
      :icon="isDark ? 'bi:sun' : 'ph:moon-fill'"
      width="21"
      height="21"
      aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
import { useDark, useToggle } from '@vueuse/core';
import { Icon } from '@iconify/vue';

const isDark = useDark();
const toggleDark = useToggle(isDark);
</script>
