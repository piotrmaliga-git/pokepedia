<template>
  <div class="pointer-events-none sticky bottom-0 right-0 flex justify-end">
    <Transition name="fade">
      <button
        v-show="y > 1000"
        type="button"
        data-test="scroll-to-top"
        :aria-label="$t('scrollTop.label')"
        :title="$t('scrollTop.label')"
        class="wobble pointer-events-auto mb-5 mr-4 inline-flex size-14 cursor-pointer items-center justify-center rounded-full border-4 border-pokeball-band bg-pokeball-red-dark text-white shadow-lg hover:bg-pokeball-red-deep focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-pokeball-red-light focus-visible:ring-offset-2 focus-visible:ring-offset-white motion-safe:transition-colors dark:border-gray-900 dark:shadow-black/40 dark:focus-visible:ring-offset-gray-900 sm:mb-10 sm:mr-10 sm:size-16"
        @click="scrollToTop">
        <Icon
          icon="material-symbols:arrow-upward"
          width="32"
          height="32"
          class="size-7 sm:size-8"
          aria-hidden="true" />
      </button>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { useWindowScroll } from '@vueuse/core';
import { Icon } from '@iconify/vue';

import { prefersReducedMotion } from '@/common/utils/motion';

const { y } = useWindowScroll();

const scrollToTop = (): void => {
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
  });
};
</script>
