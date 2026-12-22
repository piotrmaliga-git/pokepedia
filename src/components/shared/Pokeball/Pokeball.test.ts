import { describe, expect, it, vi } from 'vitest';
import { mount } from '@vue/test-utils';

vi.mock('@iconify/vue', () => ({
  Icon: { name: 'Icon', template: '<span data-test="iconify" />' },
}));

import Pokeball from '@shared/Pokeball/Pokeball.vue';

describe('Pokeball', () => {
  it('renders a decorative two-colour inline SVG for the color variant', () => {
    const wrapper = mount(Pokeball, { props: { variant: 'color' } });
    const svg = wrapper.get('svg');

    expect(wrapper.find('[data-test="iconify"]').exists()).toBe(false);
    expect(svg.attributes('aria-hidden')).toBe('true');
    expect(svg.attributes('focusable')).toBe('false');
    expect(svg.attributes('viewBox')).toBe('0 0 24 24');
    expect(svg.attributes('data-variant')).toBe('color');
    expect(svg.find('title').exists()).toBe(false);
    expect(svg.get('[data-part="top"]').classes()).toContain('fill-pokeball-red');
    expect(svg.get('[data-part="bottom"]').classes()).toContain('fill-pokeball-white');
    expect(svg.get('[data-part="band"]').classes()).toContain('stroke-pokeball-band');
    expect(svg.get('[data-part="outline"]').classes()).toContain('stroke-pokeball-band');
    expect(svg.get('[data-part="button"]').classes()).toEqual(
      expect.arrayContaining(['fill-pokeball-white', 'stroke-pokeball-band'])
    );
    expect(svg.html()).not.toContain('currentColor');
  });

  it('renders a currentColor outline by default', () => {
    const svg = mount(Pokeball).get('svg');

    expect(svg.attributes('aria-hidden')).toBe('true');
    expect(svg.attributes('focusable')).toBe('false');

    expect(svg.attributes('data-variant')).toBe('mono');
    expect(svg.find('[data-part]').exists()).toBe(false);
    expect(svg.findAll('circle')).toHaveLength(2);
    expect(svg.html()).toContain('currentColor');
  });

  it('exposes an accessible name when a title is given', () => {
    const svg = mount(Pokeball, { props: { title: 'Poké Ball' } }).get('svg');

    expect(svg.attributes('role')).toBe('img');
    expect(svg.attributes('aria-label')).toBe('Poké Ball');
    expect(svg.attributes('aria-hidden')).toBeUndefined();
    expect(svg.attributes('focusable')).toBe('false');
    expect(svg.get('title').text()).toBe('Poké Ball');
  });
});
