<template>
  <Teleport
    :to="target ?? 'body'"
    :disabled="inline || !target">
    <div
      :role="kind === 'error' ? 'alert' : 'status'"
      :data-test="testId"
      class="pointer-events-auto flex w-full items-center gap-3 rounded-xl border p-4 text-sm shadow-lg"
      :class="styles[kind]">
      <div class="min-w-0 flex-1"><slot /></div>
      <button
        v-if="dismissible"
        type="button"
        class="flex size-8 shrink-0 items-center justify-center rounded-md hover:bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 dark:hover:bg-white/10"
        :aria-label="$t('common.close')"
        @click="$emit('dismiss')">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="size-5">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { NotificationProps } from '@/common/types/components';

const props = withDefaults(defineProps<NotificationProps>(), {
  kind: 'error',
  testId: undefined,
  dismissible: false,
  inline: false,
});
const emit = defineEmits<{ dismiss: [] }>();

const target = ref<HTMLElement | null>(null);
let dismissTimer: ReturnType<typeof setTimeout> | undefined;
onMounted(() => {
  target.value = document.getElementById('notification-stack');
  if (props.autoDismissMs !== undefined) {
    dismissTimer = setTimeout(() => emit('dismiss'), props.autoDismissMs);
  }
});
onBeforeUnmount(() => clearTimeout(dismissTimer));

const styles = {
  error:
    'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-gray-800 dark:text-red-300',
  success:
    'border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-gray-800 dark:text-green-300',
  warning:
    'border-yellow-200 bg-yellow-50 text-yellow-900 dark:border-yellow-700 dark:bg-gray-800 dark:text-yellow-300',
};
</script>
