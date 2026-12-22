import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import Footer from '@components/Footer/Footer.vue';
import { PRIVACY_NOTICE, TERMS_NOTICE } from '@/content/legal';

describe('Footer component tests', () => {
  const mountFooter = () =>
    mount(Footer, {
      global: { stubs: { 'router-link': { template: '<a href="/"><slot /></a>' } } },
    });

  it('should contain the proper HTML tags', () => {
    const wrapper = mountFooter();

    const imgTag = wrapper.find('img');
    const hrTag = wrapper.find('hr');

    expect(imgTag.exists()).toBeTruthy();
    expect(hrTag.exists()).toBeTruthy();
  });

  it('should not contain placeholder text or placeholder links', () => {
    const wrapper = mountFooter();

    expect(wrapper.text()).not.toMatch(/lorem|ipsum/i);
    expect(wrapper.html()).not.toContain('href="#"');
  });

  it('should link to platform home pages safely with honest labels', () => {
    const wrapper = mountFooter();
    const list = wrapper.get('ul[aria-label="Social media"]');
    const links = list.findAll('a');

    expect(links.map(link => link.attributes('href'))).toEqual([
      'https://www.facebook.com',
      'https://www.instagram.com',
      'https://x.com',
      'https://github.com',
      'https://dribbble.com',
    ]);
    links.forEach(link => {
      expect(link.attributes('target')).toBe('_blank');
      expect(link.attributes('rel')).toBe('noopener noreferrer');
      expect(link.get('.sr-only').text()).toMatch(/\(opens in a new tab\)$/);
    });
    expect(list.text()).toContain('X (Twitter)');
    expect(list.text()).not.toMatch(/follow us|our (facebook|instagram|twitter)/i);
  });

  it('should show the unpublished legal notices and no trademark disclaimer', () => {
    const wrapper = mountFooter();

    expect(wrapper.find('[data-test="fan-disclaimer"]').exists()).toBe(false);
    expect(wrapper.text()).not.toMatch(/trademark/i);
    expect(wrapper.text()).toContain(PRIVACY_NOTICE);
    expect(wrapper.text()).toContain(TERMS_NOTICE);
  });

  it('renders the copyright as plain text without a link', () => {
    const wrapper = mountFooter();
    const copyright = wrapper.get('[data-test="footer-copyright"]');

    expect(copyright.text()).toContain('Poképedia');
    expect(copyright.find('a').exists()).toBe(false);
    expect(copyright.find('router-link').exists()).toBe(false);
    expect(wrapper.get('a[href="/"]').find('img').exists()).toBe(true);
  });

  it('should use buttons for modal toggles and safe external links', () => {
    const wrapper = mountFooter();

    wrapper.findAll('[data-modal-toggle]').forEach(toggle => {
      expect(toggle.element.tagName).toBe('BUTTON');
    });

    wrapper.findAll('a[target="_blank"]').forEach(link => {
      expect(link.attributes('href')).toMatch(/^https:\/\//);
      expect(link.attributes('rel')).toBe('noopener noreferrer');
    });
  });
});
