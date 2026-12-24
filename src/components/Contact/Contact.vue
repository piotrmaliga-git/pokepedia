<template>
  <section
    id="contact"
    class="bg-theme-light dark:bg-theme-dark">
    <div
      v-reveal
      class="mx-auto max-w-screen-md px-4 py-12 lg:px-6 lg:py-20">
      <SectionTitle centered>{{ t('contact.title') }}</SectionTitle>
      <p class="mb-8 text-center text-gray-600 dark:text-gray-300 sm:text-lg lg:mb-12">
        {{ t('contact.intro') }}
      </p>
      <ContactForm />
    </div>
  </section>
</template>

<script setup lang="ts">
import ContactForm from '@/components/ContactForm/ContactForm.vue';
import SectionTitle from '@/components/SectionTitle/SectionTitle.vue';

import { useI18n } from 'vue-i18n';
import { vReveal } from '@/directives/reveal/reveal';

const { t } = useI18n();
</script>
