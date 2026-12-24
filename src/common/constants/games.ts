import type { GameTab, GameTabId, GameTrailer } from '@/common/types/games';

export const GAME_TABS: GameTab[] = [
  { id: 'main', items: ['catch', 'battle', 'generations'] },
  { id: 'apps', items: ['go', 'home', 'tcgLive'] },
  { id: 'spinoffs', items: ['mysteryDungeon', 'snap', 'unite'] },
];

export const GAME_TRAILERS: Record<GameTabId, GameTrailer> = {
  main: { key: 'scarlet', id: 'dAQBo9BGRdA' },
  apps: { key: 'go', id: 'SWtDeeXtMZM' },
  spinoffs: { key: 'snap', id: 'Q2f-ivvGw0U' },
};
