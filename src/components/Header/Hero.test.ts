import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';

import Hero from '@components/Header/Hero.vue';

describe('Hero', () => {
  it('no longer shows the "Unofficial fan-made guide" pill', () => {
    const wrapper = mount(Hero);

    expect(wrapper.text()).not.toMatch(/unofficial fan-made guide/i);
    expect(wrapper.findAll('p')).toHaveLength(1);
  });

  it('links its buttons to real sections and describes the image', () => {
    const wrapper = mount(Hero);

    expect(wrapper.findAll('h1')).toHaveLength(1);
    expect(wrapper.find('a[href="#pokedex"]').exists()).toBe(true);
    expect(wrapper.find('a[href="#contact"]').exists()).toBe(true);
    expect(wrapper.get('img').attributes('alt')).toMatch(/snorlax/i);
  });
});
