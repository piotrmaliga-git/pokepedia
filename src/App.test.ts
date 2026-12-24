import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';

import App from './App.vue';
import Hero from '@/components/Hero/Hero.vue';
import Pokedex from '@/components/Pokedex/Pokedex.vue';
import GamesAndApps from '@/components/GamesAndApps/GamesAndApps.vue';
import TradingCards from '@/components/TradingCards/TradingCards.vue';
import Faq from '@/components/Faq/Faq.vue';
import Contact from '@/components/Contact/Contact.vue';
import NotFound from '@/pages/NotFound/NotFound.vue';

const stubs = {
  'router-link': { template: '<a href="/"><slot /></a>' },
  FeaturedCards: true,
};

const sections = {
  Hero,
  Pokedex,
  GamesAndApps,
  TradingCards,
  Faq,
  Contact,
  NotFound,
};

describe.each(Object.entries(sections))('%s content', (_name, component) => {
  it('has no placeholder text, template images or dead links', () => {
    const html = mount(component, { global: { stubs } }).html();

    expect(html).not.toMatch(/lorem|ipsum|flowbite\.(s3|com)|mockup|noteworthy/i);
    expect(html).not.toContain('href="#"');
  });
});

describe('Skip link', () => {
  it('is the first element of the app and points to the main content', () => {
    const wrapper = mount(App, { global: { stubs: { RouterView: true, FloatingControls: true } } });
    const link = wrapper.get('[data-test="skip-link"]');

    expect(wrapper.html().trimStart().startsWith('<a')).toBe(true);
    expect(link.attributes('href')).toBe('#main-content');
    expect(link.text()).toMatch(/skip to main content/i);
  });
});
