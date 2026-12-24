import type { PageItem } from '@/common/types/pagination';

export const getPageCount = (total: number, pageSize: number): number =>
  Math.max(1, Math.ceil(total / pageSize));

export const clampPage = (page: number, pageCount: number): number =>
  Math.min(Math.max(1, Math.floor(page) || 1), pageCount);

export const paginate = <T>(list: T[], page: number, pageSize: number): T[] => {
  const current = clampPage(page, getPageCount(list.length, pageSize));
  return list.slice((current - 1) * pageSize, current * pageSize);
};

export const getPageItems = (page: number, pageCount: number): PageItem[] => {
  const wanted = new Set([1, pageCount, page - 1, page, page + 1]);
  const pages = [...wanted].filter(value => value >= 1 && value <= pageCount).sort((a, b) => a - b);

  const result: PageItem[] = [];
  pages.forEach((value, index) => {
    if (index > 0 && value - pages[index - 1] > 1) {
      result.push({ type: 'ellipsis', key: `gap-${value}` });
    }
    result.push({ type: 'page', key: `page-${value}`, page: value });
  });
  return result;
};
