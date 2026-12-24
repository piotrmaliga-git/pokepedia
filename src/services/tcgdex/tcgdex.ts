import { FEATURED_CARD_IDS } from '@/common/constants/tradingCards';
import { TCGDEX_ASSETS_URL, TCGDEX_BASE_SET_URL } from '@/common/references/urls';
import type { FeaturedCard } from '@/common/types/tradingCards';

const isFeaturedCard = (card: unknown, id: string): card is FeaturedCard =>
  typeof card === 'object' &&
  card !== null &&
  'id' in card &&
  card.id === id &&
  'name' in card &&
  typeof card.name === 'string' &&
  'image' in card &&
  typeof card.image === 'string' &&
  card.image.startsWith(TCGDEX_ASSETS_URL);

export const fetchFeaturedCards = async (signal?: AbortSignal): Promise<FeaturedCard[]> => {
  const response = await fetch(TCGDEX_BASE_SET_URL, { signal });
  if (!response.ok) throw new Error(`TCGdex request failed: ${response.status}`);

  const data: unknown = await response.json();
  if (!data || typeof data !== 'object' || !('cards' in data) || !Array.isArray(data.cards)) {
    throw new Error('Invalid TCGdex response');
  }

  const availableCards: unknown[] = data.cards;
  const selected = FEATURED_CARD_IDS.map(id =>
    availableCards.find((card): card is FeaturedCard => isFeaturedCard(card, id))
  );
  if (selected.some(card => !card)) throw new Error('Featured TCGdex cards are missing');

  return selected.filter((card): card is FeaturedCard => card !== undefined);
};
