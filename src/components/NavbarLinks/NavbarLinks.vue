<template>
  <div
    :id="id"
    data-test="mobile-menu"
    class="w-full items-center justify-between xl:order-1 xl:flex xl:w-auto"
    :class="{ hidden: !open }"
    @click="onMenuClick">
    <ul
      class="mt-4 flex flex-col rounded-lg border border-gray-400 bg-gray-100 p-4 font-medium dark:border-gray-500 dark:bg-gray-700 xl:mt-0 xl:flex-row xl:space-x-8 xl:border-0 xl:bg-transparent xl:p-0 dark:xl:bg-transparent">
      <li>
        <a
          href="#about"
          class="navbar-link navbar-link--dark"
          >{{ $t('nav.about') }}</a
        >
      </li>
      <li>
        <a
          href="#pokedex"
          class="navbar-link navbar-link--dark"
          >{{ $t('nav.pokedex') }}</a
        >
      </li>
      <li v-if="isAuthenticated">
        <router-link
          to="/my-pokedex"
          class="navbar-link navbar-link--dark"
          >{{ $t('nav.myPokedex') }}</router-link
        >
      </li>
      <li>
        <a
          href="#gamesAndApps"
          class="navbar-link navbar-link--dark"
          >{{ $t('nav.gamesAndApps') }}</a
        >
      </li>
      <li>
        <a
          href="#tradingCards"
          class="navbar-link navbar-link--dark"
          >{{ $t('nav.tradingCardGame') }}</a
        >
      </li>
      <li>
        <a
          href="#news"
          class="navbar-link navbar-link--dark"
          >{{ $t('nav.news') }}</a
        >
      </li>
      <li>
        <a
          href="#contact"
          class="navbar-link navbar-link--dark"
          >{{ $t('nav.contact') }}</a
        >
      </li>
      <li>
        <a
          href="#faq"
          class="navbar-link navbar-link--dark"
          >{{ $t('nav.faq') }}</a
        >
      </li>
      <template v-if="!isAuthenticated">
        <li class="xl:hidden">
          <router-link
            to="/signin"
            class="btn my-4 mr-2 w-full border border-gray-500 py-2 text-gray-700 hover:text-gray-900 dark:border-white dark:text-white">
            {{ $t('nav.signIn') }}
          </router-link>
        </li>
        <li class="xl:hidden">
          <router-link
            to="/signup"
            class="btn btn--red mb-4 mr-2 w-full py-2">
            {{ $t('nav.signUp') }}
          </router-link>
        </li>
      </template>
      <template v-else>
        <li class="xl:hidden">
          <button
            @click="signOutUser"
            data-test="signout-mobile"
            type="button"
            class="btn btn--red mr-2 w-full py-2">
            {{ $t('auth.signOut') }}
          </button>
        </li>
      </template>
    </ul>
  </div>
  <Notification v-if="signOutError">{{ signOutError }}</Notification>
</template>

<script setup lang="ts">
import type { NavbarLinksProps } from '@/common/types/components';
import { useAuth } from '@/composables/useAuth/useAuth';
import { useSignOut } from '@/composables/useSignOut/useSignOut';
import Notification from '@/components/Notification/Notification.vue';

withDefaults(defineProps<NavbarLinksProps>(), {
  id: 'mobile-menu-language-select',
  open: false,
});

const emit = defineEmits<{ navigate: [] }>();

const onMenuClick = (event: MouseEvent): void => {
  if ((event.target as Element | null)?.closest('a, button')) {
    emit('navigate');
  }
};

const { isAuthenticated } = useAuth();
const { signOutUser, signOutError } = useSignOut();
</script>
