import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';

import SectionTitle from '@shared/SectionTitle/SectionTitle.vue';

describe('SectionTitle', () => {
  it('renders only the heading, without any eyebrow or ball', () => {
    const wrapper = mount(SectionTitle, { slots: { default: 'Heading' } });

    expect(wrapper.get('h2').text()).toBe('Heading');
    expect(wrapper.find('p').exists()).toBe(false);
    expect(wrapper.find('svg').exists()).toBe(false);
  });

  it('centers the heading only when asked to', () => {
    const plain = mount(SectionTitle, { slots: { default: 'Heading' } });
    const centered = mount(SectionTitle, {
      props: { centered: true },
      slots: { default: 'Heading' },
    });

    expect(plain.classes()).not.toContain('text-center');
    expect(centered.classes()).toContain('text-center');
  });
});
