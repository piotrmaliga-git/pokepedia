import { afterEach, describe, expect, it } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import News from './News.vue';
import i18n from '@/common/translations/i18n';

describe('News', () => {
  let wrapper: ReturnType<typeof mount>;

  afterEach(() => {
    wrapper?.unmount();
    document.body.style.overflow = '';
  });

  it('opens featured articles and restores focus and scroll after Escape', async () => {
    document.body.style.overflow = 'auto';
    wrapper = mount(News, { attachTo: document.body });
    const cards = wrapper.findAll('article button');
    expect(cards).toHaveLength(6);

    await cards[0].trigger('click');
    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]');
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(
      document.getElementById(dialog?.getAttribute('aria-labelledby') ?? '')?.textContent
    ).toBe('A fresh way to explore the Pokédex');
    expect(dialog?.textContent).toContain('Try searching by type');
    expect(dialog?.querySelectorAll('p')).toHaveLength(5);
    expect(
      document.getElementById(dialog?.getAttribute('aria-describedby') ?? '')?.textContent
    ).toContain('Start with a favourite type');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.activeElement?.textContent).toContain('Close modal');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    expect(document.activeElement?.textContent).toContain('Close modal');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await flushPromises();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
    expect(document.body.style.overflow).toBe('auto');
    expect(document.activeElement).toBe(cards[0].element);
  });

  it('opens a grid article in Polish and closes on backdrop click', async () => {
    i18n.global.locale.value = 'pl';
    wrapper = mount(News, { attachTo: document.body });
    await wrapper.findAll('article button')[5].trigger('click');
    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]');
    expect(dialog?.textContent).toContain('Pierwsze kroki w budowaniu talii');
    expect(dialog?.textContent).toContain('Rozegraj kilka przyjacielskich partii');
    expect(dialog?.textContent).toContain('23 grudnia 2026');

    document.querySelector<HTMLElement>('[data-test="news-backdrop"]')?.click();
    await flushPromises();
    expect(document.body.querySelector('[role="dialog"]')).toBeNull();
  });

  it('unlocks scrolling when unmounted while open', async () => {
    wrapper = mount(News, { attachTo: document.body });
    await wrapper.findAll('article button')[0].trigger('click');
    wrapper.unmount();
    expect(document.body.style.overflow).toBe('');
  });
});
