import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';

import TradingsCards from '@components/TradingCards/TradingsCards.vue';

describe('Trading cards', () => {
  it('keeps the primer without the rules link', () => {
    const wrapper = mount(TradingsCards, {
      global: { stubs: { FeaturedCards: true } },
    });
    expect(wrapper.get('h2').text()).toBe('Trading card game');
    expect(wrapper.text()).toContain('How it works');
    expect(wrapper.text()).not.toContain('Rules, card sets and products change over time');
    expect(wrapper.find('a[href="https://www.pokemon.com/us/pokemon-tcg"]').exists()).toBe(false);
  });
});
