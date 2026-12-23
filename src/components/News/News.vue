<template>
  <section
    id="news"
    class="bg-white dark:bg-gray-800/40">
    <div class="mx-auto max-w-screen-2xl px-4 py-12 lg:px-6 lg:py-20 xl:px-8">
      <SectionTitle centered>{{ t('news.title') }}</SectionTitle>
      <p class="mx-auto mb-10 max-w-2xl text-center text-gray-600 dark:text-gray-300">
        {{ t('news.intro') }}
      </p>
      <div class="grid gap-8 md:grid-cols-2">
        <article
          v-for="article in articles.slice(0, 2)"
          :key="article.id">
          <button
            type="button"
            class="group w-full rounded-lg text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pokeball-red-dark"
            :aria-label="t(`news.articles.${article.id}.title`)"
            @click="openArticle(article, $event)">
            <NewsArt :variant="article.variant" />
            <span
              class="mt-4 inline-block rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-800 dark:bg-violet-900 dark:text-violet-100">
              {{ t(`news.categories.${article.category}`) }}
            </span>
            <span
              class="mt-3 block text-2xl font-bold text-gray-900 group-hover:underline dark:text-white sm:text-3xl">
              {{ t(`news.articles.${article.id}.title`) }}
            </span>
            <span class="mt-2 block text-gray-600 dark:text-gray-300">{{
              t(`news.articles.${article.id}.summary`)
            }}</span>
            <time
              :datetime="article.date"
              class="mt-3 block text-sm text-gray-600 dark:text-gray-300"
              >{{ formatDate(article.date) }}</time
            >
          </button>
        </article>
      </div>
      <div class="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <article
          v-for="article in articles.slice(2)"
          :key="article.id">
          <button
            type="button"
            class="group w-full rounded-lg text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pokeball-red-dark"
            :aria-label="t(`news.articles.${article.id}.title`)"
            @click="openArticle(article, $event)">
            <NewsArt :variant="article.variant" />
            <span
              class="mt-4 inline-block rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-800 dark:bg-violet-900 dark:text-violet-100">
              {{ t(`news.categories.${article.category}`) }}
            </span>
            <span
              class="mt-3 block text-lg font-bold text-gray-900 group-hover:underline dark:text-white">
              {{ t(`news.articles.${article.id}.title`) }}
            </span>
            <span class="mt-2 block text-gray-600 dark:text-gray-300">{{
              t(`news.articles.${article.id}.summary`)
            }}</span>
            <time
              :datetime="article.date"
              class="mt-3 block text-sm text-gray-600 dark:text-gray-300"
              >{{ formatDate(article.date) }}</time
            >
          </button>
        </article>
      </div>
    </div>
    <Teleport to="body">
      <div
        v-if="selected"
        class="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-3 dark:bg-gray-900/30 dark:backdrop-blur-sm sm:p-4"
        data-test="news-backdrop"
        @click.self="closeArticle">
        <div
          ref="panel"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          :aria-labelledby="titleId"
          :aria-describedby="bodyId"
          class="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-lg border-t-8 border-pokeball-red bg-white shadow-xl dark:bg-gray-800">
          <div
            class="flex items-start justify-between gap-3 border-b border-gray-200 p-4 dark:border-gray-700 sm:p-5">
            <h2
              :id="titleId"
              class="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
              {{ t(`news.articles.${selected.id}.title`) }}
            </h2>
            <button
              ref="closeButton"
              type="button"
              class="shrink-0 rounded-lg p-2 text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-600"
              @click="closeArticle">
              <Icon
                icon="ion:close-round"
                width="16"
                height="16"
                aria-hidden="true" />
              <span class="sr-only">{{ t('modal.close') }}</span>
            </button>
          </div>
          <div class="space-y-4 p-4 text-gray-700 dark:text-gray-300 sm:p-6">
            <NewsArt :variant="selected.variant" />
            <p class="text-sm font-medium">
              {{ t(`news.categories.${selected.category}`) }} ·
              <time :datetime="selected.date">{{ formatDate(selected.date) }}</time>
            </p>
            <p :id="bodyId">{{ t(`news.articles.${selected.id}.summary`) }}</p>
            <p
              v-for="(paragraph, index) in t(`news.articles.${selected.id}.body`).split('\n\n')"
              :key="index">
              {{ paragraph }}
            </p>
          </div>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId } from 'vue';
import { Icon } from '@iconify/vue';
import { useI18n } from 'vue-i18n';
import SectionTitle from '@shared/SectionTitle/SectionTitle.vue';
import NewsArt from './NewsArt.vue';

const articles = [
  { id: 'explore', category: 'exploring', variant: 0, date: '2026-12-23' },
  { id: 'collect', category: 'cards', variant: 1, date: '2026-12-23' },
  { id: 'team', category: 'games', variant: 2, date: '2026-12-23' },
  { id: 'pokedex', category: 'exploring', variant: 3, date: '2026-12-23' },
  { id: 'types', category: 'games', variant: 4, date: '2026-12-23' },
  { id: 'deck', category: 'cards', variant: 5, date: '2026-12-23' },
] as const;
type Article = (typeof articles)[number];
const { t, locale } = useI18n();
const selected = ref<Article | null>(null);
const panel = ref<HTMLElement | null>(null);
const closeButton = ref<HTMLButtonElement | null>(null);
const uid = `news-${useId()}`;
const titleId = `${uid}-title`;
const bodyId = `${uid}-body`;
let trigger: HTMLElement | null = null;
let previousOverflow = '';

const formatDate = (date: string) =>
  new Intl.DateTimeFormat(locale.value === 'pl' ? 'pl-PL' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeArticle();
  } else if (event.key === 'Tab' && panel.value && closeButton.value) {
    event.preventDefault();
    closeButton.value.focus();
  }
};

const openArticle = async (article: Article, event: MouseEvent) => {
  trigger = event.currentTarget as HTMLElement;
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', onKeydown);
  selected.value = article;
  await nextTick();
  closeButton.value?.focus();
};

const closeArticle = () => {
  if (!selected.value) return;
  selected.value = null;
  document.body.style.overflow = previousOverflow;
  document.removeEventListener('keydown', onKeydown);
  trigger?.focus();
  trigger = null;
};

onBeforeUnmount(closeArticle);
</script>
