<template>
  <div>
    <div class="mb-4 border-b border-gray-300 dark:border-gray-700">
      <div
        class="-mb-px flex flex-wrap"
        role="tablist"
        :aria-label="t('games.tablistLabel')">
        <button
          v-for="(tab, index) in tabs"
          :id="`games-tab-${tab.id}`"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="selected === tab.id"
          :aria-controls="`games-panel-${tab.id}`"
          :tabindex="selected === tab.id ? 0 : -1"
          class="inline-block rounded-t-lg border-b-2 px-4 py-3 text-base font-medium transition-colors"
          :class="
            selected === tab.id
              ? 'border-pokeball-red-dark text-pokeball-red-dark dark:border-pokeball-red-light dark:text-pokeball-red-light'
              : 'border-transparent text-gray-600 hover:border-gray-400 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white'
          "
          @click="emit('update:selected', tab.id)"
          @keydown.right.prevent="focusTab(index + 1)"
          @keydown.left.prevent="focusTab(index - 1)">
          {{ t(`games.tabs.${tab.id}.label`) }}
        </button>
      </div>
    </div>

    <div
      v-for="tab in tabs"
      v-show="selected === tab.id"
      :id="`games-panel-${tab.id}`"
      :key="tab.id"
      role="tabpanel"
      :aria-labelledby="`games-tab-${tab.id}`"
      tabindex="0"
      class="card p-5 text-base">
      <p class="mb-3 text-gray-700 dark:text-gray-200">{{ t(`games.tabs.${tab.id}.intro`) }}</p>
      <ul class="list-disc space-y-2 pl-5 text-gray-600 dark:text-gray-300">
        <li
          v-for="item in tab.items"
          :key="item">
          <strong class="font-semibold text-gray-900 dark:text-white">{{
            t(`games.tabs.${tab.id}.items.${item}.name`)
          }}</strong>
          – {{ t(`games.tabs.${tab.id}.items.${item}.text`) }}
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

interface GameTab {
  id: 'main' | 'apps' | 'spinoffs';
  items: string[];
}

defineProps<{ selected: GameTab['id'] }>();
const emit = defineEmits<{ (e: 'update:selected', value: GameTab['id']): void }>();
const { t } = useI18n();

const tabs: GameTab[] = [
  { id: 'main', items: ['catch', 'battle', 'generations'] },
  { id: 'apps', items: ['go', 'home', 'tcgLive'] },
  { id: 'spinoffs', items: ['mysteryDungeon', 'snap', 'unite'] },
];
const focusTab = (index: number): void => {
  const next = tabs[(index + tabs.length) % tabs.length];
  emit('update:selected', next.id);
  document.getElementById(`games-tab-${next.id}`)?.focus();
};
</script>
