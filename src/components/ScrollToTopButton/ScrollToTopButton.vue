<template>
  <Transition name="fade">
    <FloatingButton
      v-show="y > 500"
      data-test="scroll-to-top"
      :label="$t('scrollTop.label')"
      @click="scrollToTop">
      <Icon
        icon="material-symbols:arrow-upward"
        width="32"
        height="32"
        class="size-7 sm:size-8"
        aria-hidden="true" />
    </FloatingButton>
  </Transition>
</template>

<script setup lang="ts">
import { useWindowScroll } from '@vueuse/core';
import { Icon } from '@iconify/vue';
import FloatingButton from '@/components/FloatingButton/FloatingButton.vue';

import { prefersReducedMotion } from '@/common/utils/motion';

const { y } = useWindowScroll();

const scrollToTop = (): void => {
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
};
</script>
