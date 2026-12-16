'use client';

import { Button, Tag } from '@/components/ui';
import { PartThumb } from '@/features/shared/components/PartThumb';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { ListingCard } from '../../../types/listing.types';
import classes from './PartCard.module.scss';

const text = UI_TEXT.searchResults.listing;

export interface PartCardProps {
  card: ListingCard;
  onOpen: (card: ListingCard) => void;
  onAddToCart: (card: ListingCard) => void;
}

/** One section-row card: pills, identity, price, stock-aware CTA. */
export function PartCard({ card, onOpen, onAddToCart }: PartCardProps) {
  return (
    <article className={classes.card}>
      <button type="button" className={classes.body} onClick={() => onOpen(card)}>
        <div className={classes.pills}>
          {card.matchPercent != null && (
            <Tag label={`${card.matchPercent}% Match`} tone="success" />
          )}
          <Tag label={card.conditionLabel} tone="warning" />
          {!card.inStock && <Tag label={text.quoteOnRequest} tone="info" />}
        </div>
        {/* Never blank: own image -> category image (by GA id, else part name) -> box icon. */}
        <PartThumb
          src={card.image}
          genericArticleId={card.genericArticleId}
          partName={card.partTypeLabel || card.title}
          variant="card"
          iconSize="md"
          className={classes.thumb}
        />

        <h3 className={classes.title}>{card.title}</h3>
        {card.brand && <p className={classes.brand}>{card.brand}</p>}
        <p className={classes.partNumber}>{card.partNumber}</p>
        {card.fitmentSummary && <p className={classes.fitment}>{card.fitmentSummary}</p>}
        {card.priceDisplay ? (
          <p className={classes.price}>{card.priceDisplay}</p>
        ) : (
          <p className={classes.priceOnRequest}>{text.priceOnRequest}</p>
        )}
      </button>
      {/* OOS parts stay addable — they flow into the cart's Request-a-Quote path. */}
      <Button
        fullWidth
        variant={card.inStock ? 'primary' : 'secondary'}
        leftIcon="cart"
        onClick={() => onAddToCart(card)}
      >
        {text.addToCart}
      </Button>
    </article>
  );
}
