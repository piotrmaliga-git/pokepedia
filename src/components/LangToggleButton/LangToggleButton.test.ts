import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';

vi.mock('@iconify/vue', () => ({ Icon: { template: '<i />' } }));

import i18n from '@/common/translations/i18n';
import Tr from '@/common/translations/translation';
import LangToggleButton from './LangToggleButton.vue';

let wrapper: VueWrapper | undefined;

const mountToggle = () => {
  wrapper = mount(LangToggleButton, { attachTo: document.body });
  return wrapper;
};

const trigger = (w: VueWrapper) => w.get('[data-test="language-trigger"]');

describe('LangToggleButton', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubEnv('VITE_SUPPORTED_LOCALES', 'en,pl');
    localStorage.clear();
    i18n.global.locale.value = 'en';
    document.documentElement.setAttribute('lang', 'en');
  });

  afterEach(() => {
    wrapper?.unmount();
    wrapper = undefined;
  });

  it('renders one option per supported locale as keyboard-focusable buttons', () => {
    const w = mountToggle();

    expect(w.findAll('li').length).toBe(2);
    expect(w.findAll('li button').length).toBe(2);
    expect(w.find('li[role], li[onclick]').exists()).toBe(false);
  });

  it('shows the current language name and an accessible label', async () => {
    const w = mountToggle();

    expect(trigger(w).text()).toContain('English');
    expect(trigger(w).attributes('aria-label')).toBe('Language: English');

    i18n.global.locale.value = 'pl';
    await flushPromises();

    expect(trigger(w).text()).toContain('Polski');
    expect(trigger(w).attributes('aria-label')).toBe('Język: Polski');
  });

  it('opens and closes the menu with aria-expanded and Escape', async () => {
    const w = mountToggle();
    const menu = w.get('ul');

    expect(trigger(w).attributes('aria-expanded')).toBe('false');
    expect(trigger(w).attributes('aria-controls')).toBe(menu.attributes('id'));
    expect(menu.isVisible()).toBe(false);

    await trigger(w).trigger('click');
    await flushPromises();

    expect(trigger(w).attributes('aria-expanded')).toBe('true');
    expect(menu.isVisible()).toBe(true);
    expect(document.activeElement?.textContent?.trim()).toBe('English');

    await menu.trigger('keydown', { key: 'Escape' });

    expect(trigger(w).attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger(w).element);
  });

  it('closes the menu on an outside click', async () => {
    const w = mountToggle();

    await trigger(w).trigger('click');
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await flushPromises();

    expect(trigger(w).attributes('aria-expanded')).toBe('false');
  });

  it('passes the clicked option locale to switchLanguage', async () => {
    const spy = vi.spyOn(Tr, 'switchLanguage');
    const w = mountToggle();

    await w.findAll('li button')[1].trigger('click');
    await flushPromises();

    expect(spy).toHaveBeenCalledWith('pl');
  });

  it('switches the app locale, updates <html lang> and persists the choice', async () => {
    const w = mountToggle();

    await trigger(w).trigger('click');
    await w.findAll('li button')[1].trigger('click');
    await flushPromises();

    expect(i18n.global.locale.value).toBe('pl');
    expect(document.documentElement.getAttribute('lang')).toBe('pl');
    expect(localStorage.getItem('user-locale')).toBe('pl');
    expect(w.findAll('li button')[1].attributes('aria-current')).toBe('true');
    expect(trigger(w).attributes('aria-expanded')).toBe('false');

    await w.findAll('li button')[0].trigger('click');
    await flushPromises();

    expect(i18n.global.locale.value).toBe('en');
    expect(document.documentElement.getAttribute('lang')).toBe('en');
    expect(localStorage.getItem('user-locale')).toBe('en');
  });

  it('moves focus between options with ArrowDown, ArrowUp, Home and End', async () => {
    const w = mountToggle();
    const menu = w.get('ul');
    const options = w.findAll('li button');

    await trigger(w).trigger('click');
    await flushPromises();
    expect(document.activeElement).toBe(options[0].element);

    await menu.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(options[1].element);

    await menu.trigger('keydown', { key: 'ArrowDown' });
    expect(document.activeElement).toBe(options[0].element);

    await menu.trigger('keydown', { key: 'ArrowUp' });
    expect(document.activeElement).toBe(options[1].element);

    await menu.trigger('keydown', { key: 'Home' });
    expect(document.activeElement).toBe(options[0].element);

    await menu.trigger('keydown', { key: 'End' });
    expect(document.activeElement).toBe(options[1].element);
  });

  it('opens the menu with ArrowDown on the trigger and closes it on Tab', async () => {
    const w = mountToggle();

    await trigger(w).trigger('keydown', { key: 'ArrowDown' });
    await flushPromises();

    expect(trigger(w).attributes('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(w.findAll('li button')[0].element);

    await w.get('ul').trigger('keydown', { key: 'Tab' });

    expect(trigger(w).attributes('aria-expanded')).toBe('false');
  });

  it('renders option flags, lang attributes and a check on the current language', async () => {
    const w = mountToggle();
    const options = w.findAll('li button');
    const check = '[data-test="language-current-check"]';

    expect(options.map(o => o.attributes('lang'))).toEqual(['en', 'pl']);
    expect(options[0].text()).toContain('English');
    expect(options[1].text()).toContain('Polski');
    expect(options[0].find(check).exists()).toBe(true);
    expect(options[1].find(check).exists()).toBe(false);
    expect(options[0].classes()).toContain('font-semibold');
    expect(options[1].classes()).not.toContain('font-semibold');
    expect(options[0].get(check).classes()).toContain('text-green-800');

    i18n.global.locale.value = 'pl';
    await flushPromises();

    expect(options[0].find(check).exists()).toBe(false);
    expect(options[1].find(check).exists()).toBe(true);
  });

  it('keeps a gap between the option label and the current check', () => {
    const w = mountToggle();
    const option = w.findAll('li button')[0];

    expect(option.classes()).toContain('gap-x-3');
    expect(option.get('[data-test="language-current-check"]').classes()).toContain('ml-auto');
  });
});
