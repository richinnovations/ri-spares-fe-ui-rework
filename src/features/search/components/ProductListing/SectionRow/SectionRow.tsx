'use client';

import { Icon } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { ListingCard } from '../../../types/listing.types';
import { PartCard } from '../PartCard';
import { useSectionRow } from './useSectionRow';
import classes from './SectionRow.module.scss';

export interface SectionRowProps {
  title: string;
  cards: ListingCard[];
  /** Section size before filtering — a non-empty raw section that filtered to
   * zero shows an inline notice instead of vanishing. */
  rawCount: number;
  onOpen: (card: ListingCard) => void;
  onAddToCart: (card: ListingCard) => void;
}

/** Horizontal scroll-snap row of PartCards with desktop chevrons. */
export function SectionRow({ title, cards, rawCount, onOpen, onAddToCart }: SectionRowProps) {
  const { trackRef, scrollPrev, scrollNext } = useSectionRow();

  if (rawCount === 0) return null;

  return (
    <section className={classes.root} aria-label={title}>
      <header className={classes.header}>
        <h2 className={classes.title}>{title}</h2>
        {cards.length > 0 && (
          <div className={classes.nav}>
            <button type="button" className={classes.navBtn} onClick={scrollPrev} aria-label="Scroll back">
              <Icon name="chevronLeft" size="sm" />
            </button>
            <button type="button" className={classes.navBtn} onClick={scrollNext} aria-label="Scroll forward">
              <Icon name="chevronRight" size="sm" />
            </button>
          </div>
        )}
      </header>
      {cards.length > 0 ? (
        <div className={classes.track} ref={trackRef}>
          {cards.map((card) => (
            <PartCard key={card.id} card={card} onOpen={onOpen} onAddToCart={onAddToCart} />
          ))}
        </div>
      ) : (
        <p className={classes.filteredOut}>{UI_TEXT.searchResults.listing.filteredOut}</p>
      )}
    </section>
  );
}
