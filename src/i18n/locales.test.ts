import { describe, expect, it } from 'vitest';

import i18n, { polishPluralRule } from '@/i18n';
import enSource from '@/i18n/locales/en.json?raw';
import plSource from '@/i18n/locales/pl.json?raw';

type Messages = { [key: string]: string | Messages };

const en = JSON.parse(enSource) as Messages;
const pl = JSON.parse(plSource) as Messages;

const flattenKeys = (messages: Messages, prefix = ''): string[] =>
  Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'string' ? [`${prefix}${key}`] : flattenKeys(value, `${prefix}${key}.`)
  );

const flattenValues = (messages: Messages): string[] =>
  Object.values(messages).flatMap(value =>
    typeof value === 'string' ? [value] : flattenValues(value)
  );

describe('locale messages', () => {
  it('English and Polish define exactly the same keys', () => {
    const enKeys = flattenKeys(en);

    expect(enKeys.length).toBeGreaterThan(100);
    expect(flattenKeys(pl).sort()).toEqual(enKeys.sort());
  });

  it('has no empty translations', () => {
    for (const value of [...flattenValues(en), ...flattenValues(pl)]) {
      expect(value.trim()).not.toBe('');
    }
  });

  it('translates every Pokemon type into Polish', () => {
    const types = (pl.pokedex as Messages).types as Messages;

    expect(types.Fire).toBe('Ognisty');
    expect(types.Fairy).toBe('Baśniowy');
    expect(Object.keys(types)).toHaveLength(18);
  });
});

describe('polishPluralRule', () => {
  it.each([
    [1, 0],
    [2, 1],
    [4, 1],
    [5, 2],
    [12, 2],
    [14, 2],
    [22, 1],
    [25, 2],
    [0, 2],
  ])('selects the right form for %i', (count, index) => {
    expect(polishPluralRule(count, 3)).toBe(index);
  });

  it('is used for Polish pluralised messages', () => {
    const { t } = i18n.global;

    expect(
      t('pokedex.status.showing', { start: 1, end: 1, total: 1 }, { locale: 'pl', plural: 1 })
    ).toContain('z 1 Pokemona');
    expect(
      t('pokedex.status.showing', { start: 1, end: 3, total: 3 }, { locale: 'pl', plural: 3 })
    ).toContain('z 3 Pokemonów');
    expect(
      t('pokedex.status.showing', { start: 1, end: 24, total: 60 }, { locale: 'pl', plural: 60 })
    ).toContain('Pokemonów');
  });
});
