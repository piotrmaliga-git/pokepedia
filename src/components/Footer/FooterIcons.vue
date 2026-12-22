<template>
  <ul
    class="-ml-3 mt-4 flex flex-wrap gap-1 sm:ml-0 sm:mt-0 sm:justify-end"
    :aria-label="t('footer.socialMedia')">
    <li
      v-for="link in links"
      :key="link.href">
      <a
        :href="link.href"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex size-11 items-center justify-center rounded-lg text-gray-300 transition-colors hover:bg-white/10 hover:text-white">
        <Icon
          :icon="link.icon"
          width="22"
          height="22"
          aria-hidden="true" />
        <span class="sr-only">{{ link.label }} {{ t('common.opensInNewTab') }}</span>
      </a>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { Icon } from '@iconify/vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const links = [
  { label: 'Facebook', href: 'https://www.facebook.com', icon: 'mdi:facebook' },
  { label: 'Instagram', href: 'https://www.instagram.com', icon: 'mdi:instagram' },
  { label: 'X (Twitter)', href: 'https://x.com', icon: 'ri:twitter-x-fill' },
  { label: 'GitHub', href: 'https://github.com', icon: 'mdi:github' },
  { label: 'Dribbble', href: 'https://dribbble.com', icon: 'mdi:dribbble' },
];
</script>
