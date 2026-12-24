export type GameTabId = 'main' | 'apps' | 'spinoffs';

export interface GameTab {
  id: GameTabId;
  items: string[];
}

export interface GameTrailer {
  key: string;
  id: string;
}
