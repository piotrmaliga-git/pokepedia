<template>
  <a
    :href="`#${targetId}`"
    class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-gray-900 focus:shadow-lg"
    data-test="skip-link"
    @click.prevent="skip">
    {{ $t('skipLink.label') }}
  </a>
</template>

<script setup lang="ts">
import type { SkipLinkProps } from '@/common/types/components';
import { prefersReducedMotion } from '@/common/utils/motion';

const props = withDefaults(defineProps<SkipLinkProps>(), { targetId: 'main-content' });

const skip = (): void => {
  const target = document.getElementById(props.targetId);

  if (!target) {
    return;
  }

  target.focus();
  target.scrollIntoView?.({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
};
</script>
