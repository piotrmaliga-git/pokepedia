import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { Icon } from '@iconify/vue';

import PokemonPagination from '@components/Pokedex/PokemonPagination.vue';

const labels = (wrapper: ReturnType<typeof mount>) =>
  wrapper.findAll('li').map(item => {
    const button = item.find('button');
    return button.exists() ? button.attributes('aria-label') : item.text();
  });

describe('PokemonPagination', () => {
  it('is hidden when there is only one page', () => {
    const wrapper = mount(PokemonPagination, { props: { page: 1, pageCount: 1 } });

    expect(wrapper.find('nav').exists()).toBe(false);
  });

  it('renders a labelled nav with decorative chevrons', () => {
    const wrapper = mount(PokemonPagination, { props: { page: 1, pageCount: 3 } });

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Pokédex pages');
    const icons = wrapper.findAllComponents(Icon);
    expect(icons.map(icon => icon.vm.$attrs.icon)).toEqual([
      'mdi:chevron-left',
      'mdi:chevron-right',
    ]);
    icons.forEach(icon => expect(icon.attributes('aria-hidden')).toBe('true'));
  });

  it('shows first, last and the current page with neighbours, using ellipses for gaps', () => {
    const wrapper = mount(PokemonPagination, { props: { page: 10, pageCount: 43 } });

    expect(labels(wrapper)).toEqual([
      'Previous page',
      'Page 1',
      '…',
      'Page 9',
      'Page 10',
      'Page 11',
      '…',
      'Page 43',
      'Next page',
    ]);
  });

  it('does not add an ellipsis when pages are adjacent', () => {
    const wrapper = mount(PokemonPagination, { props: { page: 2, pageCount: 4 } });

    expect(labels(wrapper)).toEqual([
      'Previous page',
      'Page 1',
      'Page 2',
      'Page 3',
      'Page 4',
      'Next page',
    ]);
  });

  it('marks the current page and disables Previous/Next at the bounds', async () => {
    const wrapper = mount(PokemonPagination, { props: { page: 1, pageCount: 5 } });
    const button = (name: string) => wrapper.get(`button[aria-label="${name}"]`);

    expect(button('Page 1').attributes('aria-current')).toBe('page');
    expect(button('Page 2').attributes('aria-current')).toBeUndefined();
    expect(button('Previous page').attributes('disabled')).toBeDefined();
    expect(button('Next page').attributes('disabled')).toBeUndefined();

    await wrapper.setProps({ page: 5 });

    expect(button('Previous page').attributes('disabled')).toBeUndefined();
    expect(button('Next page').attributes('disabled')).toBeDefined();
  });

  it('has touch targets of at least 44px', () => {
    const wrapper = mount(PokemonPagination, { props: { page: 1, pageCount: 3 } });

    wrapper.findAll('button').forEach(button => {
      expect(button.classes()).toContain('min-h-11');
      expect(button.classes()).toContain('min-w-11');
    });
  });

  it('emits the requested page', async () => {
    const wrapper = mount(PokemonPagination, { props: { page: 3, pageCount: 5 } });

    await wrapper.get('button[aria-label="Next page"]').trigger('click');
    await wrapper.get('button[aria-label="Previous page"]').trigger('click');
    await wrapper.get('button[aria-label="Page 5"]').trigger('click');
    await wrapper.get('button[aria-label="Page 3"]').trigger('click');

    expect(wrapper.emitted('change')).toEqual([[4], [2], [5]]);
  });
});
