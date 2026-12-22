import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';

import PokeballDivider from '@shared/Pokeball/PokeballDivider.vue';

describe('PokeballDivider', () => {
  it('is decorative and shows the two-colour ball in a ringed white badge above following content', () => {
    const wrapper = mount(PokeballDivider);
    const badge = wrapper.get('[data-test="pokeball-divider-badge"]');
    const ball = badge.get('svg');

    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.classes()).toContain('z-10');
    expect(badge.classes()).toEqual(
      expect.arrayContaining(['rounded-full', 'border-pokeball-band', 'bg-pokeball-white'])
    );
    expect(ball.attributes('aria-hidden')).toBe('true');
    expect(ball.attributes('data-variant')).toBe('color');
    expect(ball.classes()).toContain('size-10');
  });
});
