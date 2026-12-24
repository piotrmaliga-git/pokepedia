import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';

import FeaturedCards from './FeaturedCards.vue';

const cards = [
  ['base1-2', 'Blastoise'],
  ['base1-15', 'Venusaur'],
  ['base1-4', 'Charizard'],
  ['base1-10', 'Mewtwo'],
  ['base1-58', 'Pikachu'],
  ['base1-6', 'Gyarados'],
  ['base1-1', 'Alakazam'],
  ['base1-8', 'Machamp'],
  ['base1-12', 'Ninetales'],
  ['base1-14', 'Raichu'],
  ['base1-16', 'Zapdos'],
  ['base1-23', 'Arcanine'],
  ['base1-3', 'Chansey'],
  ['base1-5', 'Clefairy'],
  ['base1-7', 'Hitmonchan'],
  ['base1-9', 'Magneton'],
  ['base1-11', 'Nidoking'],
  ['base1-13', 'Poliwrath'],
  ['base1-17', 'Beedrill'],
  ['base1-18', 'Dragonair'],
].map(([id, name]) => ({ id, name, image: `https://assets.tcgdex.net/en/base/base1/${id}` }));
const ok = (body: unknown) => ({ ok: true, json: () => Promise.resolve(body) } as Response);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Featured cards', () => {
  it('loads selected cards and navigates with buttons and arrow keys', async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok({ cards }));
    vi.stubGlobal('fetch', fetchMock);
    const wrapper = mount(FeaturedCards);
    expect(wrapper.get('[role="status"]').text()).toContain('Loading');
    await flushPromises();
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.tcgdex.net/v2/en/sets/base1',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
    expect(wrapper.get('[aria-live="polite"]').text()).toContain('3 of 20');
    expect(wrapper.get('[aria-live="polite"] .sr-only').text()).toContain('Charizard');
    expect(wrapper.findAll('article p')).toHaveLength(0);
    await wrapper.get('button[aria-label="Next featured card"]').trigger('click');
    expect(wrapper.get('[aria-live="polite"]').text()).toContain('Mewtwo');
    await wrapper.get('[role="region"]').trigger('keydown.left');
    expect(wrapper.get('[aria-live="polite"]').text()).toContain('Charizard');
    for (let i = 0; i < 3; i++) {
      await wrapper.get('button[aria-label="Next featured card"]').trigger('click');
    }
    expect(wrapper.get('[aria-live="polite"]').text()).toContain('Gyarados');
    await wrapper.get('[role="region"]').trigger('keydown.left');
    await wrapper.get('[role="region"]').trigger('keydown.left');
    await wrapper.get('[role="region"]').trigger('keydown.left');
    await wrapper.get('img[alt="Charizard trading card"]').trigger('error');
    expect(wrapper.text()).toContain('Card image unavailable');
    wrapper.unmount();
  });

  it('shows an error for an invalid response and retries', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(ok({ cards: [] }))
        .mockResolvedValue(ok({ cards }))
    );
    const wrapper = mount(FeaturedCards);
    await flushPromises();
    expect(wrapper.get('[role="alert"]').text()).toContain('could not be loaded');
    await wrapper.get('[role="alert"] button').trigger('click');
    await flushPromises();
    expect(wrapper.get('[aria-live="polite"]').text()).toContain('Charizard');
    wrapper.unmount();
  });
});
