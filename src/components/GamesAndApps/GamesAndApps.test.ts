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
    expect(wrapper.get('iframe').attributes('src')).toBe(
      'https://www.youtube-nocookie.com/embed/SWtDeeXtMZM'
    );
    expect(wrapper.findAll('[role="group"] button')[1].attributes('aria-pressed')).toBe('true');
    await tabs[1].trigger('keydown.right');
    expect(tabs[2].attributes('aria-selected')).toBe('true');
    expect(wrapper.get('iframe').attributes('src')).toBe(
      'https://www.youtube-nocookie.com/embed/Q2f-ivvGw0U'
    );
  });

  it('gives the video a title and loads it lazily', () => {
    const iframe = mount(GamesAndApps).get('iframe');

    expect(iframe.attributes('title')).toBeTruthy();
    expect(iframe.attributes('loading')).toBe('lazy');
  });

  it('keeps the game category in sync when a trailer is selected', async () => {
    const wrapper = mount(GamesAndApps);
    const videos = wrapper.findAll('[role="group"] button');

    expect(videos).toHaveLength(3);
    expect(videos[0].attributes('aria-pressed')).toBe('true');
    expect(wrapper.get('iframe').attributes('src')).toBe(
      'https://www.youtube-nocookie.com/embed/dAQBo9BGRdA'
    );
    await videos[2].trigger('click');

    expect(videos[0].attributes('aria-pressed')).toBe('false');
    expect(videos[2].attributes('aria-pressed')).toBe('true');
    expect(wrapper.get('iframe').attributes('src')).toBe(
      'https://www.youtube-nocookie.com/embed/Q2f-ivvGw0U'
    );
    expect(wrapper.get('iframe').attributes('title')).toContain('New Pokemon Snap');
    expect(wrapper.findAll('[role="tab"]')[2].attributes('aria-selected')).toBe('true');
    expect(wrapper.find('a[href^="https://www.youtube.com/watch"]').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('Featured games');
  });
});
