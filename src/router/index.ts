import {
  createRouter,
  createWebHistory,
  type RouteLocationNormalized,
  type RouteLocationRaw,
} from 'vue-router';
import { watch } from 'vue';

import { isAuthenticated, waitForAuthReady } from '@/composables/useAuth';
import i18n from '@/i18n';

declare module 'vue-router' {
  interface RouteMeta {
    titleKey?: string;
    guestOnly?: boolean;
    requiresAuth?: boolean;
  }
}

export const authGuard = async (to: RouteLocationNormalized): Promise<RouteLocationRaw | true> => {
  if (!to.meta.guestOnly && !to.meta.requiresAuth) {
    return true;
  }

  await waitForAuthReady();

  if (to.meta.guestOnly && isAuthenticated.value) {
    return { path: '/' };
  }

  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return { name: 'signin', query: { redirect: to.fullPath } };
  }

  return true;
};

export const getDocumentTitle = (route: Pick<RouteLocationNormalized, 'name' | 'meta'>): string => {
  const { t } = i18n.global;

  if (route.name === 'home') {
    return t('meta.homeTitle');
  }

  return route.meta.titleKey
    ? t('meta.titleTemplate', { title: t(route.meta.titleKey) })
    : 'Poképedia';
};

export const updateDocumentTitle = (
  route: Pick<RouteLocationNormalized, 'name' | 'meta'>
): void => {
  document.title = getDocumentTitle(route);
};

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_BASE_URL),
  scrollBehavior: to => {
    const target = to.hash && document.getElementById(to.hash.slice(1));
    return target ? { el: target } : false;
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@views/Home/Home.vue'),
      meta: { titleKey: 'meta.titles.home' },
    },
    {
      path: '/my-pokedex',
      name: 'my-pokedex',
      component: () => import('@views/MyPokedex/MyPokedex.vue'),
      meta: { titleKey: 'meta.titles.myPokedex', requiresAuth: true },
    },
    {
      path: '/signin',
      name: 'signin',
      component: () => import('@views/Auth/SignIn/SignIn.vue'),
      meta: { titleKey: 'meta.titles.signin', guestOnly: true },
    },
    {
      path: '/signup',
      name: 'signup',
      component: () => import('@views/Auth/SignUp/SignUp.vue'),
      meta: { titleKey: 'meta.titles.signup', guestOnly: true },
    },
    {
      path: '/forgotpassword',
      name: 'forgotpassword',
      component: () => import('@views/Auth/ForgotPassword/ForgotPassword.vue'),
      meta: { titleKey: 'meta.titles.forgotPassword', guestOnly: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@views/NotFound/NotFound.vue'),
      meta: { titleKey: 'meta.titles.notFound' },
    },
  ],
});

router.beforeEach(authGuard);

router.afterEach(to => {
  updateDocumentTitle(to);
});

watch(i18n.global.locale, () => {
  updateDocumentTitle(router.currentRoute.value);
});

export default router;
