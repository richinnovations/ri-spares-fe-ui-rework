'use client';

import { Tag } from '@/components/ui';
import { PartCard } from '@/features/search/components/ProductListing/PartCard';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { ListingCard } from '@/features/search/types/listing.types';
import type { CategoryPartCardVm } from './useCategoryPartsPage';
import classes from './CategoryPartsPage.module.scss';

const text = UI_TEXT.categoryParts;

export interface PartsGridProps {
  cards: CategoryPartCardVm[];
  /** Show the per-card "Fits <vehicle>" tags — only meaningful once fitment is active. */
  showFitTags: boolean;
  onOpen: (card: ListingCard) => void;
  onAddToCart: (card: ListingCard) => void;
}

/** The parts grid — a `PartCard` per part, plus fit tags for the matching garage vehicles. */
export function PartsGrid({ cards, showFitTags, onOpen, onAddToCart }: PartsGridProps) {
  return (
    <div className={classes.grid}>
      {cards.map(({ card, fits }) => (
        <div key={card.id} className={classes.tile}>
          <PartCard card={card} onOpen={onOpen} onAddToCart={onAddToCart} />
          {showFitTags && fits.length > 0 && (
            <div className={classes.fitTags}>
              {fits.map((label) => (
                <Tag key={label} label={`${text.fitsPrefix} ${label}`} tone="primary" />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
