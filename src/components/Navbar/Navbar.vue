<template>
  <nav
    class="absolute z-50 w-full"
    :aria-label="$t('nav.label')">
    <div
      class="mx-auto flex max-w-screen-2xl flex-wrap items-center justify-between p-4 lg:px-6 xl:px-8">
      <router-link
        to="/"
        class="flex items-center">
        <Image
          imgClass="mr-3 h-10 sm:h-12"
          :alt="$t('common.homeLink')"
          :src="logoImage" />
      </router-link>
      <div class="flex items-center xl:order-2">
        <ThemeToggleButton />
        <LangToggleDropdown />
        <template v-if="!isAuthenticated">
          <router-link
            to="/signin"
            class="btn mr-2 hidden px-4 py-2 xl:inline-flex">
            {{ $t('nav.signIn') }}
          </router-link>
          <router-link
            to="/signup"
            class="btn btn--red mr-2 hidden px-4 py-2 xl:inline-flex">
            {{ $t('nav.signUp') }}
          </router-link>
        </template>
        <template v-else>
          <span
            data-test="user-name"
            class="mr-3 hidden text-sm font-medium text-white xl:block"
            >{{ userLabel }}</span
          >
          <button
            @click="signOutUser"
            data-test="signout"
            type="button"
            class="btn btn--red mr-2 hidden px-4 py-2 xl:block">
            {{ $t('auth.signOut') }}
          </button>
        </template>
        <button
          ref="menuToggle"
          type="button"
          data-test="menu-toggle"
          class="ml-1 inline-flex items-center rounded-lg p-2 text-sm text-white hover:bg-white/10 xl:hidden"
          :aria-controls="MENU_ID"
          :aria-expanded="menuOpen ? 'true' : 'false'"
          @click="toggleMenu">
          <span class="sr-only">{{ menuOpen ? $t('nav.closeMenu') : $t('nav.openMenu') }}</span>
          <Icon
            icon="charm:menu-hamburger"
            width="24"
            height="24"
            aria-hidden="true" />
        </button>
      </div>
      <NavbarLinks
        :id="MENU_ID"
        :open="menuOpen"
        @navigate="closeMenu" />
    </div>
  </nav>
</template>

<script setup lang="ts">
import ThemeToggleButton from '@/components/ThemeToggleButton/ThemeToggleButton.vue';
import LangToggleDropdown from '@/components/LangToggleButton/LangToggleButton.vue';
import NavbarLinks from '@/components/NavbarLinks/NavbarLinks.vue';
import Image from '@/components/Image/Image.vue';

import logoImage from '@/assets/images/logo/Pokepedia.png';

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Icon } from '@iconify/vue';

import { useAuth } from '@/composables/useAuth/useAuth';
import { useSignOut } from '@/composables/useSignOut/useSignOut';
import { DESKTOP_MEDIA_QUERY } from '@/common/constants/ui';

const MENU_ID = 'mobile-menu-language-select';

const menuOpen = ref(false);
const menuToggle = ref<HTMLButtonElement | null>(null);

const closeMenu = (): void => {
  menuOpen.value = false;
};

const toggleMenu = (): void => {
  menuOpen.value = !menuOpen.value;
};

const onKeydown = (event: KeyboardEvent): void => {
  if (event.key !== 'Escape' || !menuOpen.value) {
    return;
  }

  closeMenu();
  menuToggle.value?.focus();
};

const onDesktopChange = (event: MediaQueryListEvent): void => {
  if (event.matches) {
    closeMenu();
  }
};

let desktopQuery: MediaQueryList | undefined;

onMounted(() => {
  document.addEventListener('keydown', onKeydown);
  if (typeof window.matchMedia === 'function') {
    desktopQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    desktopQuery.addEventListener?.('change', onDesktopChange);
  }
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown);
  desktopQuery?.removeEventListener?.('change', onDesktopChange);
});

const route = useRoute();
watch(() => route?.fullPath, closeMenu);

const { user, isAuthenticated } = useAuth();
const { signOutUser } = useSignOut();

const userLabel = computed(() => user.value?.displayName || user.value?.email || '');
</script>
