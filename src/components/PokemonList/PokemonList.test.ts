import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import PokemonList from './PokemonList.vue';
import i18n from '@/common/translations/i18n';

const pokemon = [
  { id: 1, name: 'Bulbasaur', types: ['Grass'] },
  { id: 4, name: 'Charmander', types: ['Fire'] },
] as never;

const mountList = () => mount(PokemonList, { props: { pokemon } });

describe('PokemonList', () => {
  it('uses a container-based responsive grid instead of fixed column classes', () => {
    const list = mountList().get('ul');

    expect(list.classes().some(name => /^(sm:|lg:)?grid-cols-\d+$/.test(name))).toBe(false);
    expect(list.classes().some(name => name.includes('auto-fill'))).toBe(true);
    expect(list.classes().some(name => name.includes('/4'))).toBe(true);
  });

  it('renders cards gray in light mode and keeps the dark classes', () => {
    const cards = mountList().findAll('li');

    expect(cards).toHaveLength(2);
    cards.forEach(card => {
      expect(card.classes()).toEqual(
        expect.arrayContaining([
          'bg-gray-100',
          'border-gray-300',
          'dark:bg-gray-800',
          'dark:border-gray-700',
        ])
      );
    });
  });

  it('uses geeks and maniaków wording in the locales', () => {
    expect(i18n.global.t('about.title', {}, { locale: 'en' })).toContain('geeks');
    expect(i18n.global.t('about.title', {}, { locale: 'pl' })).toContain('maniaków');
  });
});
