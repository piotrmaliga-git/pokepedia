import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { ref } from 'vue';

const scrollY = ref(0);
const reducedMotion = vi.fn(() => false);

vi.mock('@vueuse/core', () => ({ useWindowScroll: () => ({ x: ref(0), y: scrollY }) }));
vi.mock('@/utils/motion', () => ({ prefersReducedMotion: () => reducedMotion() }));
vi.mock('@iconify/vue', () => ({ Icon: { template: '<i />' } }));

import i18n from '@/i18n';
import ScrollToTopButton from '@components/ScrollToTopButton/ScrollToTopButton.vue';

const button = (w: ReturnType<typeof mount>) => w.get('[data-test="scroll-to-top"]');
const isShown = (w: ReturnType<typeof mount>) =>
  (button(w).element as HTMLElement).style.display !== 'none';

describe('ScrollToTopButton', () => {
  beforeEach(() => {
    scrollY.value = 0;
    reducedMotion.mockReturnValue(false);
    window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('stays hidden until the page is scrolled past 1000px', async () => {
    const w = mount(ScrollToTopButton);

    expect(isShown(w)).toBe(false);

    scrollY.value = 1000;
    await flushPromises();
    expect(isShown(w)).toBe(false);

    scrollY.value = 1001;
    await flushPromises();
    expect(isShown(w)).toBe(true);
  });

  it('scrolls smoothly to the top when motion is allowed', async () => {
    scrollY.value = 2000;
    const w = mount(ScrollToTopButton);

    await button(w).trigger('click');

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('jumps instantly to the top when reduced motion is preferred', async () => {
    reducedMotion.mockReturnValue(true);
    scrollY.value = 2000;
    const w = mount(ScrollToTopButton);

    await button(w).trigger('click');

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });

  it('has a translated accessible label and tooltip', async () => {
    const w = mount(ScrollToTopButton);

    expect(button(w).attributes('aria-label')).toBe('Back to top');
    expect(button(w).attributes('title')).toBe('Back to top');

    i18n.global.locale.value = 'pl';
    await flushPromises();

    expect(button(w).attributes('aria-label')).toBe('Powrót na górę');
    expect(button(w).attributes('title')).toBe('Powrót na górę');
  });
});
