export type PageItem =
  | { type: 'page'; key: string; page: number }
  | { type: 'ellipsis'; key: string };
