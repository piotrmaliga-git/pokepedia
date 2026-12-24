<template>
  <footer class="bg-pokeball-dark text-gray-300">
    <PokeballDivider />
    <div class="mx-auto w-full max-w-screen-2xl px-4 py-8 lg:px-6 lg:py-10 xl:px-8">
      <div class="md:flex md:justify-between">
        <div class="mb-6 md:mb-0">
          <router-link
            to="/"
            class="flex items-center">
            <Image
              imgClass="mr-3 h-12"
              :alt="t('common.homeLink')"
              :src="logoImage" />
          </router-link>
          <p class="mt-4 max-w-xs text-sm">{{ t('footer.tagline') }}</p>
        </div>
        <FooterLinks />
      </div>
      <hr class="my-6 border-gray-700 sm:mx-auto lg:my-8" />
      <div class="sm:flex sm:items-center sm:justify-between">
        <span
          class="text-sm sm:text-center"
          data-test="footer-copyright"
          >&copy; {{ currentYear }} Poképedia</span
        >
        <FooterIcons />
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import FooterLinks from '@/components/FooterLinks/FooterLinks.vue';
import FooterIcons from '@/components/FooterIcons/FooterIcons.vue';
import Image from '@/components/Image/Image.vue';
import PokeballDivider from '@/components/PokeballDivider/PokeballDivider.vue';

import logoImage from '@/assets/images/logo/Pokepedia.png';

import { onMounted } from 'vue';
import { initFlowbite } from 'flowbite';
import { useNow, useDateFormat } from '@vueuse/core';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

onMounted(() => {
  initFlowbite();
});

const currentYear = useDateFormat(useNow(), 'YYYY');
</script>
