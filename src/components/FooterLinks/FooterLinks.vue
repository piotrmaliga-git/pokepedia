<template>
  <div class="grid grid-cols-2 gap-8 sm:gap-12">
    <div>
      <h2 class="mb-4 text-sm font-semibold uppercase tracking-wider text-pokeball-red-light">
        {{ t('footer.resources') }}
      </h2>
      <ul class="space-y-3 font-medium">
        <li>
          <a
            :href="POKEMON_OFFICIAL_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-block py-1 hover:text-white hover:underline"
            >Pokemon.com<span class="sr-only"> {{ t('footer.officialSite') }}</span></a
          >
        </li>
        <li>
          <a
            :href="BULBAPEDIA_URL"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-block py-1 hover:text-white hover:underline"
            >Bulbapedia<span class="sr-only"> {{ t('footer.communityEncyclopedia') }}</span></a
          >
        </li>
      </ul>
    </div>
    <div>
      <h2 class="mb-4 text-sm font-semibold uppercase tracking-wider text-pokeball-red-light">
        {{ t('footer.legal') }}
      </h2>
      <ul class="space-y-3 font-medium">
        <li>
          <button
            type="button"
            class="inline-block py-1 text-left hover:text-white hover:underline"
            data-modal-target="policy-modal"
            data-modal-toggle="policy-modal">
            {{ t('footer.privacyPolicy') }}
          </button>
        </li>
        <li>
          <button
            type="button"
            class="inline-block py-1 text-left hover:text-white hover:underline"
            data-modal-target="term-and-conditions-modal"
            data-modal-toggle="term-and-conditions-modal">
            {{ t('footer.terms') }}
          </button>
        </li>
      </ul>
      <Modal
        id="policy-modal"
        dataModalHide="policy-modal"
        tabindex="-1"
        :headingTitle="t('footer.privacyPolicy')"
        :text="t('legal.privacyNotice')" />
      <Modal
        id="term-and-conditions-modal"
        dataModalHide="term-and-conditions-modal"
        tabindex="-1"
        :headingTitle="t('footer.terms')"
        :text="t('legal.termsNotice')" />
    </div>
  </div>
</template>

<script setup lang="ts">
import Modal from '@/components/Modal/Modal.vue';

import { useI18n } from 'vue-i18n';
import { BULBAPEDIA_URL, POKEMON_OFFICIAL_URL } from '@/common/references/urls';

const { t } = useI18n();
</script>
