'use client';

import { Button, Tag } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { ListingCard } from '@/features/search/types/listing.types';
import styles from './RelatedProductCard.module.scss';

export interface RelatedProductCardProps {
  card: ListingCard;
  onOpen: (card: ListingCard) => void;
  onAddToCart: (card: ListingCard) => void;
}

export function RelatedProductCard({ card, onOpen, onAddToCart }: RelatedProductCardProps) {
  const text = UI_TEXT.productDetails;

  return (
    <article className={styles.card}>
      <div className={styles.chips}>
        {card.matchPercent != null && (
          <Tag tone="success" label={`${card.matchPercent}${text.related.matchSuffix}`} />
        )}
        <Tag tone="warning" label={card.conditionLabel} />
      </div>

      <button type="button" className={styles.titleButton} onClick={() => onOpen(card)}>
        {card.title}
      </button>

      <p className={styles.meta}>
        <span>{card.brand}</span>
        {card.brand && card.partNumber && <span className={styles.metaDivider} aria-hidden />}
        <span>{card.partNumber}</span>
      </p>

      <p className={styles.price}>{card.priceDisplay ?? text.price.onRequest}</p>

      <Button
        variant={card.inStock ? 'primary' : 'secondary'}
        fullWidth
        leftIcon="cart"
        className={styles.cta}
        onClick={() => onAddToCart(card)}
      >
        {card.inStock ? text.actions.addToCart : text.actions.requestQuote}
      </Button>
    </article>
  );
}
