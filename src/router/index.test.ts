import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RouteLocationNormalized } from 'vue-router';
import { createMemoryHistory, createRouter } from 'vue-router';
import { nextTick } from 'vue';

const auth = vi.hoisted(() => ({
  authenticated: { value: false },
  waitForAuthReady: vi.fn(),
}));

vi.mock('@/composables/useAuth/useAuth', async () => {
  const { computed, ref } = await import('vue');
  const flag = ref(false);
  auth.authenticated = flag;

  return {
    isAuthenticated: computed(() => flag.value),
    waitForAuthReady: auth.waitForAuthReady,
  };
});

import router, { authGuard } from '@/router';

const route = (meta: Record<string, unknown>, fullPath = '/x') =>
  ({ meta, fullPath } as unknown as RouteLocationNormalized);

describe('router auth guard', () => {
  beforeEach(() => {
    auth.authenticated.value = false;
    auth.waitForAuthReady.mockReset();
    auth.waitForAuthReady.mockResolvedValue(undefined);
  });

  it('waits for auth readiness before deciding', async () => {
    let release: () => void = () => undefined;
    auth.waitForAuthReady.mockReturnValue(new Promise<void>(r => (release = r)));

    let settled = false;
    const pending = authGuard(route({ requiresAuth: true })).then(result => {
      settled = true;
      return result;
    });
    await Promise.resolve();
    expect(settled).toBe(false);

    release();
    await expect(pending).resolves.toEqual({ name: 'signin', query: { redirect: '/x' } });
  });

  it('redirects an authenticated user away from guestOnly routes to home', async () => {
    auth.authenticated.value = true;

    await expect(authGuard(route({ guestOnly: true }))).resolves.toEqual({ path: '/' });
  });

  it('allows a guest on guestOnly routes', async () => {
    await expect(authGuard(route({ guestOnly: true }))).resolves.toBe(true);
  });

  it('redirects a guest from requiresAuth routes to signin with the original path', async () => {
    await expect(authGuard(route({ requiresAuth: true }, '/profile?tab=1'))).resolves.toEqual({
      name: 'signin',
      query: { redirect: '/profile?tab=1' },
    });
  });

  it('allows an authenticated user on requiresAuth routes', async () => {
    auth.authenticated.value = true;

    await expect(authGuard(route({ requiresAuth: true }))).resolves.toBe(true);
  });

  it('allows routes without auth meta for everyone', async () => {
    await expect(authGuard(route({}))).resolves.toBe(true);
  });

  it('does not wait for auth on public routes', async () => {
    auth.waitForAuthReady.mockReturnValue(new Promise<void>(() => undefined));

    await expect(authGuard(route({}))).resolves.toBe(true);
    expect(auth.waitForAuthReady).not.toHaveBeenCalled();
  });

  describe('with auth that never resolves', () => {
    const buildRouter = () => {
      const stub = { template: '<div />' };
      const instance = createRouter({
        history: createMemoryHistory(),
        routes: router.getRoutes().map(r => ({
          path: r.path,
          name: r.name,
          meta: r.meta,
          component: stub,
        })),
      });
      instance.beforeEach(authGuard);
      return instance;
    };

    const isPending = async (promise: Promise<unknown>) => {
      let settled = false;
      promise.then(
        () => (settled = true),
        () => (settled = true)
      );
      await new Promise(resolve => setTimeout(resolve, 20));
      return !settled;
    };

    beforeEach(() => {
      auth.waitForAuthReady.mockReturnValue(new Promise<void>(() => undefined));
    });

    it('navigates to home and NotFound', async () => {
      const instance = buildRouter();

      await instance.push('/');
      expect(instance.currentRoute.value.name).toBe('home');

      await instance.push('/no/such/page');
      expect(instance.currentRoute.value.name).toBe('NotFound');
      expect(auth.waitForAuthReady).not.toHaveBeenCalled();
    });

    it('real route table: public routes have no auth meta', () => {
      for (const name of ['home', 'NotFound']) {
        const meta = router.getRoutes().find(r => r.name === name)?.meta;
        expect(meta?.guestOnly).toBeUndefined();
        expect(meta?.requiresAuth).toBeUndefined();
      }
    });

    it('still waits on guestOnly and requiresAuth routes', async () => {
      const instance = buildRouter();
      instance.addRoute({
        path: '/private',
        name: 'private',
        meta: { requiresAuth: true },
        component: { template: '<div />' },
      });

      expect(await isPending(instance.push('/signin'))).toBe(true);
      expect(await isPending(instance.push('/private'))).toBe(true);
      expect(auth.waitForAuthReady).toHaveBeenCalled();
    });
  });

  it('marks signin, signup and forgotpassword as guestOnly', () => {
    for (const name of ['signin', 'signup', 'forgotpassword']) {
      expect(router.getRoutes().find(r => r.name === name)?.meta.guestOnly).toBe(true);
    }
    expect(router.getRoutes().find(r => r.name === 'home')?.meta.guestOnly).toBeUndefined();
  });

  it('protects the My Pokédex route', () => {
    const saved = router.getRoutes().find(r => r.name === 'my-pokedex');
    expect(saved?.path).toBe('/my-pokedex');
    expect(saved?.meta.requiresAuth).toBe(true);
  });

  it('scrolls to an existing section when navigating with a hash', () => {
    const section = document.createElement('section');
    section.id = 'pokedex';
    document.body.appendChild(section);
    try {
      expect(router.options.scrollBehavior?.(route({}, '/#pokedex'), route({}), null)).toBe(false);
      expect(
        router.options.scrollBehavior?.({ ...route({}), hash: '#pokedex' }, route({}), null)
      ).toEqual({ el: section });
    } finally {
      section.remove();
    }
  });
});

describe('document titles', () => {
  it('builds localized titles and updates them when the locale changes', async () => {
    const { getDocumentTitle } = await import('@/router');
    const i18n = (await import('@/common/translations/i18n')).default;
    const signin = router.getRoutes().find(r => r.name === 'signin')!;
    const home = router.getRoutes().find(r => r.name === 'home')!;

    expect(getDocumentTitle(signin)).toBe('Poképedia | Sign in');
    expect(getDocumentTitle(home)).toBe('Poképedia – a website for Pokemon geeks');

    i18n.global.locale.value = 'pl';

    expect(getDocumentTitle(signin)).toBe('Poképedia | Logowanie');
    expect(getDocumentTitle(home)).toContain('maniaków Pokemon');
  });

  it('re-renders document.title for the current route on locale change', async () => {
    const i18n = (await import('@/common/translations/i18n')).default;
    await router.push('/missing-page');
    await router.isReady();

    expect(document.title).toBe('Poképedia | Page not found');

    i18n.global.locale.value = 'pl';
    await nextTick();

    expect(document.title).toBe('Poképedia | Nie znaleziono strony');
  });
});
