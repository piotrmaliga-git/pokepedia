import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import About from './About.vue';

describe('About component tests', () => {
  it('should contain the proper HTML tags', () => {
    const wrapper = mount(About);

    expect(wrapper.findAll('h2').length).toBe(1);
    expect(wrapper.findAll('h3').length).toBe(4);
    expect(wrapper.find('section#about').exists()).toBe(true);
  });

  it('links each feature to the matching section', () => {
    const wrapper = mount(About);

    expect(wrapper.findAll('a').map(link => link.attributes('href'))).toEqual([
      '#pokedex',
      '#gamesAndApps',
      '#tradingCards',
      '#news',
    ]);
    expect(wrapper.get('a[href="#news"] h3').text()).toBe('News');
  });

  it('should not contain placeholder text or remote template images', () => {
    const wrapper = mount(About);

    expect(wrapper.text()).not.toMatch(/lorem|ipsum/i);
    expect(wrapper.html()).not.toContain('flowbite');
    expect(wrapper.findAll('img').length).toBe(0);
  });

  it('renders in Polish when the locale is switched', async () => {
    const i18n = (await import('@/common/translations/i18n')).default;
    const wrapper = mount(About);

    i18n.global.locale.value = 'pl';
    await nextTick();

    expect(wrapper.find('h2').text()).toBe(i18n.global.t('about.title'));
    expect(wrapper.text()).not.toContain(i18n.global.t('about.title', {}, { locale: 'en' }));
    expect(wrapper.get('a[href="#news"] h3').text()).toBe('Aktualności');
  });
});
