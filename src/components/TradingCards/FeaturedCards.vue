<template>
  <div
    class="text-gray-900 dark:text-white"
    role="region"
    :aria-label="t('tcg.featured.title')"
    @keydown.left.prevent="previous"
    @keydown.right.prevent="next">
    <div class="flex flex-wrap items-end justify-between gap-5">
      <div>
        <h3 class="text-2xl font-bold sm:text-3xl">{{ t('tcg.featured.title') }}</h3>
        <p class="mt-2 text-sm text-gray-600 dark:text-gray-300">
          {{ t('tcg.featured.description') }}
        </p>
      </div>
      <div
        v-if="cards.length"
        class="flex gap-2">
        <button
          type="button"
          class="flex size-11 items-center justify-center rounded-full border border-gray-300 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
          :aria-label="t('tcg.featured.previous')"
          @click="previous">
          <Icon
            icon="mdi:arrow-left"
            width="22"
            aria-hidden="true" />
        </button>
        <button
          type="button"
          class="flex size-11 items-center justify-center rounded-full border border-gray-300 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
          :aria-label="t('tcg.featured.next')"
          @click="next">
          <Icon
            icon="mdi:arrow-right"
            width="22"
            aria-hidden="true" />
        </button>
      </div>
    </div>

    <p
      v-if="loading"
      class="py-16 text-center text-gray-600 dark:text-gray-300"
      role="status">
      {{ t('tcg.featured.loading') }}
    </p>
    <div
      v-else-if="error"
      class="py-12 text-center"
      role="alert">
      <p class="text-gray-600 dark:text-gray-300">{{ t('tcg.featured.error') }}</p>
      <button
        type="button"
        class="btn-primary mt-4"
        @click="loadCards">
        {{ t('common.tryAgain') }}
      </button>
    </div>
    <div
      v-else
      class="mt-8">
      <div class="grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
        <article
          v-for="(card, index) in visibleCards"
          :key="card.id"
          :class="index === 1 ? 'block' : 'hidden sm:block'"
          class="text-center">
          <img
            v-if="!failedImages.includes(card.id)"
            :src="`${card.image}/high.webp`"
            :alt="t('tcg.featured.imageAlt', { name: card.name })"
            :class="index === 1 ? 'max-w-[340px]' : 'max-w-[290px] opacity-80'"
            class="mx-auto aspect-[2/3] w-full rounded-lg object-contain"
            @error="failedImages.push(card.id)" />
          <div
            v-else
            class="mx-auto flex aspect-[2/3] w-full max-w-[340px] items-center justify-center rounded-lg bg-gray-100 p-4 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            {{ t('tcg.featured.imageUnavailable') }}
          </div>
          <h4 class="mt-4 font-bold">{{ card.name }}</h4>
        </article>
      </div>
      <p
        class="mt-5 text-center text-sm text-gray-600 dark:text-gray-300"
        aria-live="polite">
        <span class="sr-only">{{ cards[activeIndex].name }} — </span>
        {{
          t('tcg.featured.position', {
            current: activeIndex + 1,
            total: cards.length,
          })
        }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

interface FeaturedCard {
  id: string;
  name: string;
  image: string;
}

const featuredIds = [
  'base1-2',
  'base1-15',
  'base1-4',
  'base1-10',
  'base1-58',
  'base1-6',
  'base1-1',
  'base1-8',
  'base1-12',
  'base1-14',
  'base1-16',
  'base1-23',
  'base1-3',
  'base1-5',
  'base1-7',
  'base1-9',
  'base1-11',
  'base1-13',
  'base1-17',
  'base1-18',
];
const { t } = useI18n();
const cards = ref<FeaturedCard[]>([]);
const activeIndex = ref(2);
const loading = ref(true);
const error = ref(false);
const failedImages = ref<string[]>([]);
let controller: AbortController | undefined;

const visibleCards = computed(() => {
  if (!cards.value.length) return [];
  return [-1, 0, 1].map(
    offset => cards.value[(activeIndex.value + offset + cards.value.length) % cards.value.length]
  );
});

function previous() {
  if (cards.value.length)
    activeIndex.value = (activeIndex.value - 1 + cards.value.length) % cards.value.length;
}

function next() {
  if (cards.value.length) activeIndex.value = (activeIndex.value + 1) % cards.value.length;
}

async function loadCards() {
  controller?.abort();
  controller = new AbortController();
  const signal = controller.signal;
  loading.value = true;
  error.value = false;
  failedImages.value = [];
  try {
    const response = await fetch('https://api.tcgdex.net/v2/en/sets/base1', { signal });
    if (!response.ok) throw new Error(`TCGdex request failed: ${response.status}`);
    const data: unknown = await response.json();
    if (!data || typeof data !== 'object' || !('cards' in data) || !Array.isArray(data.cards)) {
      throw new Error('Invalid TCGdex response');
    }
    const availableCards: unknown[] = data.cards;
    const selected = featuredIds.map(id =>
      availableCards.find(
        (card: unknown): card is FeaturedCard =>
          typeof card === 'object' &&
          card !== null &&
          'id' in card &&
          card.id === id &&
          'name' in card &&
          typeof card.name === 'string' &&
          'image' in card &&
          typeof card.image === 'string' &&
          card.image.startsWith('https://assets.tcgdex.net/')
      )
    );
    if (selected.some(card => !card)) throw new Error('Featured TCGdex cards are missing');
    cards.value = selected.filter((card): card is FeaturedCard => card !== undefined);
    activeIndex.value = 2;
  } catch (cause) {
    if (!signal.aborted) {
      console.error('Unable to load featured cards', cause);
      cards.value = [];
      error.value = true;
    }
  } finally {
    if (!signal.aborted) loading.value = false;
  }
}

onMounted(loadCards);
onUnmounted(() => controller?.abort());
</script>
