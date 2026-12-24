<template>
  <div
    :id="id"
    :tabindex="tabindex"
    role="dialog"
    aria-modal="true"
    :aria-labelledby="`${id}-title`"
    class="fixed inset-x-0 top-0 z-50 hidden h-[calc(100%-1rem)] max-h-full w-full overflow-y-auto overflow-x-hidden p-4 md:inset-0">
    <div class="relative max-h-full w-full max-w-lg">
      <div
        class="relative rounded-lg border-t-8 border-pokeball-red bg-white shadow-xl dark:bg-gray-700">
        <div class="flex items-center justify-between border-b p-5 dark:border-gray-600">
          <h3
            :id="`${id}-title`"
            class="text-xl font-medium text-gray-900 dark:text-white">
            {{ headingTitle }}
          </h3>
          <button
            type="button"
            class="ml-auto inline-flex items-center rounded-lg bg-transparent p-1.5 text-sm text-gray-500 hover:bg-gray-200 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-600 dark:hover:text-white"
            :data-modal-hide="dataModalHide">
            <Icon
              icon="ion:close-round"
              width="16"
              height="16"
              aria-hidden="true" />
            <span class="sr-only">{{ $t('modal.close') }}</span>
          </button>
        </div>
        <div class="space-y-4 p-6">
          <p
            v-if="text"
            class="text-base leading-relaxed text-gray-600 dark:text-gray-300">
            {{ text }}
          </p>
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ModalProps } from '@/common/types/components';

import { onMounted } from 'vue';
import { initFlowbite } from 'flowbite';
import { Icon } from '@iconify/vue';

onMounted(() => {
  initFlowbite();
});

defineProps<ModalProps>();
</script>
