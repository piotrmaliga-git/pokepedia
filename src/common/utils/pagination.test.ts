import { describe, expect, it } from 'vitest';

import { clampPage, getPageCount, getPageItems, paginate } from './pagination';

describe('pagination helpers', () => {
  const list = Array.from({ length: 50 }, (_, index) => index + 1);

  it('counts pages and always returns at least one', () => {
    expect(getPageCount(50, 24)).toBe(3);
    expect(getPageCount(48, 24)).toBe(2);
    expect(getPageCount(0, 24)).toBe(1);
  });

  it('clamps pages into range', () => {
    expect(clampPage(0, 3)).toBe(1);
    expect(clampPage(-4, 3)).toBe(1);
    expect(clampPage(9, 3)).toBe(3);
    expect(clampPage(Number.NaN, 3)).toBe(1);
    expect(clampPage(2, 3)).toBe(2);
  });

  it('slices a page and clamps out-of-range pages', () => {
    expect(paginate(list, 1, 24)).toEqual(list.slice(0, 24));
    expect(paginate(list, 3, 24)).toEqual([49, 50]);
    expect(paginate(list, 99, 24)).toEqual([49, 50]);
    expect(paginate(list, 0, 24)).toEqual(list.slice(0, 24));
    expect(paginate([], 1, 24)).toEqual([]);
  });

  it('builds page items with ellipses around the current page', () => {
    expect(getPageItems(5, 10).map(item => (item.type === 'page' ? item.page : '...'))).toEqual([
      1,
      '...',
      4,
      5,
      6,
      '...',
      10,
    ]);
    expect(getPageItems(1, 1)).toEqual([{ type: 'page', key: 'page-1', page: 1 }]);
  });
});
