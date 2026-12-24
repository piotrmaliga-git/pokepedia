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
          <button
            data-test="user-avatar"
            type="button"
            class="mr-2 inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-pokeball-red-dark font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            :aria-label="$t('account.open', { name: userLabel })"
            aria-controls="account-panel"
            aria-haspopup="dialog"
            :aria-expanded="accountOpen"
            @click="accountOpen = true">
            <img
              v-if="user?.photoURL && !avatarFailed"
              :src="user.photoURL"
              alt=""
              referrerpolicy="no-referrer"
              class="size-full object-cover"
              @error="avatarFailed = true" />
            <span
              v-else
              aria-hidden="true"
              >{{ initials }}</span
            >
            <span
              data-test="user-name"
              class="sr-only"
              >{{ userLabel }}</span
            >
          </button>
          <button
            @click="signOutUser"
            data-test="signout"
            type="button"
            class="btn btn--red mr-2 inline-flex min-h-11 min-w-11 items-center justify-center p-2 sm:px-4">
            <Icon
              icon="material-symbols:logout"
              width="24"
              height="24"
              aria-hidden="true"
              class="sm:hidden" />
            <span class="sr-only sm:not-sr-only">{{ $t('auth.signOut') }}</span>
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
  <Notification v-if="signOutError">{{ signOutError }}</Notification>
  <SidePanel
    v-if="accountOpen && user"
    id="account-panel"
    :title="$t('account.title')"
    @close="accountOpen = false">
    <dl class="mt-6 space-y-5 break-words">
      <div v-if="user.displayName">
        <dt class="text-sm text-gray-600 dark:text-gray-300">{{ $t('account.name') }}</dt>
        <dd class="font-semibold">{{ user.displayName }}</dd>
      </div>
      <div v-if="user.email">
        <dt class="text-sm text-gray-600 dark:text-gray-300">{{ $t('account.email') }}</dt>
        <dd class="font-semibold">{{ user.email }}</dd>
      </div>
      <div>
        <dt class="text-sm text-gray-600 dark:text-gray-300">{{ $t('account.verification') }}</dt>
        <dd class="font-semibold">
          {{ $t(user.emailVerified ? 'account.verified' : 'account.unverified') }}
        </dd>
      </div>
    </dl>
  </SidePanel>
</template>

<script setup lang="ts">
import ThemeToggleButton from '@/components/ThemeToggleButton/ThemeToggleButton.vue';
import LangToggleDropdown from '@/components/LangToggleButton/LangToggleButton.vue';
import NavbarLinks from '@/components/NavbarLinks/NavbarLinks.vue';
import Image from '@/components/Image/Image.vue';
import SidePanel from '@/components/SidePanel/SidePanel.vue';
import Notification from '@/components/Notification/Notification.vue';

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
const { signOutUser, signOutError } = useSignOut();
const accountOpen = ref(false);
const avatarFailed = ref(false);

const userLabel = computed(() => user.value?.displayName || user.value?.email || '');
const initials = computed(
  () =>
    userLabel.value
      .trim()
      .split(/\s+/)
      .map(part => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || '?'
);

watch(
  () => user.value?.photoURL,
  () => (avatarFailed.value = false)
);
watch(
  () => user.value?.uid,
  () => (accountOpen.value = false)
);
watch(
  () => route?.fullPath,
  () => (accountOpen.value = false)
);
</script>
