import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';

import Faq from '@components/Faq/Faq.vue';

describe('Faq', () => {
  it('toggles answers with aria-expanded', async () => {
    const wrapper = mount(Faq);
    const buttons = wrapper.findAll('button');

    expect(buttons[0].attributes('aria-expanded')).toBe('true');
    expect(buttons[1].attributes('aria-expanded')).toBe('false');

    await buttons[1].trigger('click');

    expect(buttons[0].attributes('aria-expanded')).toBe('false');
    expect(buttons[1].attributes('aria-expanded')).toBe('true');
  });
});

describe('Faq accordion', () => {
  it('links buttons and regions and hides collapsed answers from the tab order and AT', async () => {
    const wrapper = mount(Faq);
    const buttons = wrapper.findAll('button');
    const answers = wrapper.findAll('[data-test="faq-answer"]');
    const isCollapsed = (index: number) => answers[index].classes().includes('invisible');

    expect(buttons[0].attributes('aria-controls')).toBe(answers[0].attributes('id'));
    expect(answers[0].attributes('role')).toBe('region');
    expect(answers[0].attributes('aria-labelledby')).toBe(buttons[0].attributes('id'));
    expect(isCollapsed(0)).toBe(false);
    expect(isCollapsed(1)).toBe(true);

    await buttons[1].trigger('click');

    expect(buttons[1].attributes('aria-expanded')).toBe('true');
    expect(isCollapsed(0)).toBe(true);
    expect(isCollapsed(1)).toBe(false);

    await buttons[1].trigger('click');

    expect(buttons[1].attributes('aria-expanded')).toBe('false');
    expect(isCollapsed(1)).toBe(true);
  });

  it('only animates when motion is allowed', () => {
    const answer = mount(Faq).get('[data-test="faq-answer"]');

    expect(answer.classes()).toContain(
      'motion-safe:transition-[grid-template-rows,opacity,visibility]'
    );
    expect(answer.classes()).not.toContain('transition');
  });

  it('mentions that Pokedex details come from PokeAPI', () => {
    expect(mount(Faq).text()).toMatch(/PokeAPI/);
  });
});
