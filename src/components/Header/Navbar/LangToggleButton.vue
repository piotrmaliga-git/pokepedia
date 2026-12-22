<template>
  <div
    ref="rootRef"
    class="relative mr-2"
    @keydown.esc="closeAndFocusTrigger">
    <button
      ref="triggerRef"
      type="button"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-controls="menuId"
      :aria-label="t('language.current', { language: languageName(locale) })"
      data-test="language-trigger"
      class="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg p-2 text-sm font-medium text-white hover:bg-red-600 min-[360px]:px-4"
      @click="toggle"
      @keydown.down.prevent="openFromKeyboard">
      <Icon
        :icon="flagIcon(locale)"
        width="22"
        height="22"
        class="min-[360px]:mr-2"
        aria-hidden="true" />
      <span class="hidden min-[360px]:inline">{{ languageName(locale) }}</span>
    </button>

    <div
      v-show="open"
      data-test="language-dropdown"
      class="absolute right-0 z-50 my-4 list-none divide-y divide-gray-100 rounded-lg bg-gray-100 text-base shadow dark:bg-gray-700">
      <ul
        :id="menuId"
        :aria-label="t('language.choose')"
        class="py-2 font-medium"
        @keydown="onMenuKeydown">
        <li
          v-for="(code, index) in supportedLocales"
          :key="code">
          <button
            :ref="el => setOptionRef(el, index)"
            type="button"
            :lang="code"
            :aria-current="locale === code ? 'true' : undefined"
            :class="
              locale === code
                ? 'bg-gray-200 font-semibold text-gray-900 dark:bg-gray-600 dark:text-white'
                : 'text-gray-700 dark:text-gray-300'
            "
            class="flex min-h-11 w-full items-center gap-x-3 whitespace-nowrap px-4 py-2 text-left text-sm hover:bg-gray-200 dark:hover:bg-gray-600 dark:hover:text-white"
            @click="select(code)">
            <Icon
              :icon="flagIcon(code)"
              width="16"
              height="16"
              class="shrink-0"
              aria-hidden="true" />
            <span>{{ languageName(code) }}</span>
            <Icon
              v-if="locale === code"
              icon="mdi:check"
              width="18"
              height="18"
              data-test="language-current-check"
              class="ml-auto shrink-0 text-green-800 dark:text-green-300"
              aria-hidden="true" />
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref, useId, type ComponentPublicInstance } from 'vue';
import { useI18n } from 'vue-i18n';
import { onClickOutside } from '@vueuse/core';
import { Icon } from '@iconify/vue';

import Tr from '@/i18n/translation';

const FLAG_ICONS: Record<string, string> = {
  en: 'emojione:flag-for-united-states',
  pl: 'emojione:flag-for-poland',
};

const { t, locale } = useI18n();
const supportedLocales = Tr.supportedLocales;
const menuId = `language-menu-${useId()}`;

const open = ref(false);
const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const optionRefs: (HTMLButtonElement | null)[] = [];

const languageName = (code: string): string => t(`locale.${code}`, {}, { locale: code });

const flagIcon = (code: string): string => FLAG_ICONS[code] ?? 'mdi:translate';

const setOptionRef = (el: Element | ComponentPublicInstance | null, index: number): void => {
  optionRefs[index] = el instanceof HTMLButtonElement ? el : null;
};

const focusOption = (index: number): void => {
  const count = supportedLocales.length;
  if (count === 0) {
    return;
  }
  optionRefs[(index + count) % count]?.focus();
};

const focusCurrentOption = async (): Promise<void> => {
  await nextTick();
  focusOption(Math.max(0, supportedLocales.indexOf(locale.value)));
};

const toggle = (): void => {
  open.value = !open.value;
  if (open.value) {
    void focusCurrentOption();
  }
};

const openFromKeyboard = (): void => {
  if (open.value) {
    void focusCurrentOption();
    return;
  }
  toggle();
};

const closeAndFocusTrigger = (): void => {
  if (!open.value) {
    return;
  }
  open.value = false;
  triggerRef.value?.focus();
};

const onMenuKeydown = (event: KeyboardEvent): void => {
  const current = optionRefs.findIndex(el => el !== null && el === document.activeElement);
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      focusOption(current + 1);
      break;
    case 'ArrowUp':
      event.preventDefault();
      focusOption(current < 0 ? -1 : current - 1);
      break;
    case 'Home':
      event.preventDefault();
      focusOption(0);
      break;
    case 'End':
      event.preventDefault();
      focusOption(supportedLocales.length - 1);
      break;
    case 'Tab':
      open.value = false;
      break;
  }
};

const select = async (code: string): Promise<void> => {
  await Tr.switchLanguage(code);
  closeAndFocusTrigger();
};

onClickOutside(rootRef, () => {
  open.value = false;
});
</script>
