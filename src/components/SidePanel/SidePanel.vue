<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[60] flex justify-end bg-gray-900/60"
      data-test="panel-backdrop"
      @click.self="emit('close')">
      <section
        :id="id"
        ref="panel"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="`${id}-title`"
        tabindex="-1"
        class="size-full max-w-lg overflow-y-auto overscroll-contain bg-theme-light p-4 text-gray-900 shadow-xl dark:bg-theme-dark dark:text-white sm:p-6">
        <div
          class="flex items-center justify-between gap-4 border-b border-gray-300 pb-4 dark:border-gray-600">
          <h2
            :id="`${id}-title`"
            class="text-2xl font-bold">
            {{ title }}
          </h2>
          <button
            ref="closeButton"
            type="button"
            class="inline-flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
            :aria-label="$t('common.close')"
            @click="emit('close')">
            <Icon
              icon="material-symbols:close"
              width="24"
              height="24"
              aria-hidden="true" />
          </button>
        </div>
        <slot />
      </section>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { Icon } from '@iconify/vue';
import { trapFocus } from '@/common/utils/focus';
import type { SidePanelProps } from '@/common/types/components';

defineProps<SidePanelProps>();
const emit = defineEmits<{ close: [] }>();
const panel = ref<HTMLElement | null>(null);
const closeButton = ref<HTMLButtonElement | null>(null);
let previousFocus: HTMLElement | null = null;
let previousOverflow = '';

const onKeydown = (event: KeyboardEvent) => {
  const active = document.activeElement;
  // The reCAPTCHA challenge is rendered by Google outside the dialog. Do not
  // pull focus out of its iframe while it is being operated.
  const inRecaptcha =
    active instanceof HTMLIFrameElement &&
    /^https:\/\/(?:www\.google\.com|www\.recaptcha\.net)\/recaptcha\//.test(active.src);
  if (inRecaptcha) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    emit('close');
  } else if (event.key === 'Tab' && panel.value) {
    trapFocus(event, panel.value);
  }
};

onMounted(() => {
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', onKeydown);
  closeButton.value?.focus();
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown);
  document.body.style.overflow = previousOverflow;
  if (previousFocus?.isConnected) previousFocus.focus();
});
</script>
