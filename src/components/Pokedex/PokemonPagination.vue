<template>
  <nav
    v-if="pageCount > 1"
    :aria-label="t('pagination.label')">
    <ul class="flex flex-wrap items-center justify-center gap-2">
      <li>
        <button
          type="button"
          :class="[buttonClass, edgeClass]"
          :disabled="page <= 1"
          :aria-label="t('pagination.previous')"
          @click="emit('change', page - 1)">
          <Icon
            icon="mdi:chevron-left"
            width="24"
            height="24"
            aria-hidden="true" />
        </button>
      </li>

      <li
        v-for="item in items"
        :key="item.key">
        <span
          v-if="item.type === 'ellipsis'"
          class="inline-flex min-h-11 min-w-8 items-center justify-center text-gray-600 dark:text-gray-300"
          >…</span
        >
        <button
          v-else
          type="button"
          :class="[
            buttonClass,
            item.page === page
              ? 'border-pokeball-red-dark bg-pokeball-red-dark text-white'
              : 'border-gray-300 bg-white text-gray-900 hover:border-pokeball-red-dark hover:text-pokeball-red-dark dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:hover:border-pokeball-red-light dark:hover:text-pokeball-red-light',
          ]"
          :aria-label="t('pagination.page', { page: item.page })"
          :aria-current="item.page === page ? 'page' : undefined"
          @click="item.page !== page && emit('change', item.page)">
          {{ item.page }}
        </button>
      </li>

      <li>
        <button
          type="button"
          :class="[buttonClass, edgeClass]"
          :disabled="page >= pageCount"
          :aria-label="t('pagination.next')"
          @click="emit('change', page + 1)">
          <Icon
            icon="mdi:chevron-right"
            width="24"
            height="24"
            aria-hidden="true" />
        </button>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Icon } from '@iconify/vue';
import { useI18n } from 'vue-i18n';

const props = defineProps<{ page: number; pageCount: number }>();
const emit = defineEmits<{ (e: 'change', page: number): void }>();

const { t } = useI18n();

const buttonClass =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50';
const edgeClass =
  'border-gray-300 bg-white text-gray-900 enabled:hover:border-pokeball-red-dark enabled:hover:text-pokeball-red-dark dark:border-gray-600 dark:bg-gray-800 dark:text-white';

type PageItem = { type: 'page'; key: string; page: number } | { type: 'ellipsis'; key: string };

const items = computed<PageItem[]>(() => {
  const wanted = new Set([1, props.pageCount, props.page - 1, props.page, props.page + 1]);
  const pages = [...wanted]
    .filter(value => value >= 1 && value <= props.pageCount)
    .sort((a, b) => a - b);

  const result: PageItem[] = [];
  pages.forEach((value, index) => {
    if (index > 0 && value - pages[index - 1] > 1) {
      result.push({ type: 'ellipsis', key: `gap-${value}` });
    }
    result.push({ type: 'page', key: `page-${value}`, page: value });
  });
  return result;
});
</script>
