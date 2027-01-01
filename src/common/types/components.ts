import type { GameTabId } from '@/common/types/games';
import type { PokemonCard, PokemonIndexEntry } from '@/common/types/pokemon';

export interface ImageProps {
  src: string;
  alt: string;
  imgClass?: string;
  figcaption?: string | null;
}

export interface ModalProps {
  id: string;
  dataModalHide: string;
  tabindex: string;
  headingTitle: string;
  text?: string;
}

export interface GamesAndAppsTabsProps {
  selected: GameTabId;
}

export interface NavbarLinksProps {
  id?: string;
  open?: boolean;
}

export interface NewsArtProps {
  variant: number;
}

export type NotificationKind = 'error' | 'success' | 'warning';

export interface NotificationProps {
  kind?: NotificationKind;
  testId?: string;
  dismissible?: boolean;
  inline?: boolean;
  autoDismissMs?: number;
}

export type PokeballVariant = 'color' | 'mono';

export interface PokeballProps {
  title?: string;
  variant?: PokeballVariant;
}

export interface PokemonDetailsModalProps {
  pokemon: PokemonIndexEntry | null;
}

export interface PokemonListProps {
  pokemon: PokemonCard[];
  busy?: boolean;
  canSave?: boolean;
  savedReady?: boolean;
  savedIds?: Set<number>;
  pendingIds?: Set<number>;
}

export interface PokemonPaginationProps {
  page: number;
  pageCount: number;
}

export interface SectionTitleProps {
  centered?: boolean;
}

export interface SkipLinkProps {
  targetId?: string;
}

export interface FloatingButtonProps {
  label: string;
}

export interface SidePanelProps {
  id: string;
  title: string;
}

export interface SavedPokemonCollectionProps {
  compact?: boolean;
}
