import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';

import TradingsCards from '@components/TradingCards/TradingsCards.vue';

describe('Trading cards', () => {
  it('opens external links safely', () => {
    const links = mount(TradingsCards).findAll('a');

    expect(links.length).toBeGreaterThan(0);
    links.forEach(link => {
      expect(link.attributes('href')).toMatch(/^https:\/\/www\.pokemon\.com\//);
      expect(link.attributes('rel')).toBe('noopener noreferrer');
    });
  });
});
