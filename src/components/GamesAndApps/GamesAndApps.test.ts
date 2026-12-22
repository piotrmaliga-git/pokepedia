import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';

import GamesAndApps from '@components/GamesAndApps/GamesAndApps.vue';

describe('Games and apps tabs', () => {
  it('shows one panel at a time and switches on click', async () => {
    const wrapper = mount(GamesAndApps);
    const tabs = wrapper.findAll('[role="tab"]');
    const panels = () =>
      wrapper
        .findAll('[role="tabpanel"]')
        .map(panel => !(panel.attributes('style') ?? '').includes('display: none'));

    expect(tabs).toHaveLength(3);
    expect(panels()).toEqual([true, false, false]);

    await tabs[1].trigger('click');

    expect(tabs[1].attributes('aria-selected')).toBe('true');
    expect(panels()).toEqual([false, true, false]);
  });

  it('gives the video a title and loads it lazily', () => {
    const iframe = mount(GamesAndApps).get('iframe');

    expect(iframe.attributes('title')).toBeTruthy();
    expect(iframe.attributes('loading')).toBe('lazy');
  });
});
