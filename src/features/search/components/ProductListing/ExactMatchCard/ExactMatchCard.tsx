'use client';

import { Button, Surface, Tag } from '@/components/ui';
import { PartThumb } from '@/features/shared/components/PartThumb';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { ListingCard } from '../../../types/listing.types';
import classes from './ExactMatchCard.module.scss';

const text = UI_TEXT.searchResults.listing;

export interface ExactMatchCardProps {
  card: ListingCard;
  onOpen: (card: ListingCard) => void;
  onAddToCart: (card: ListingCard) => void;
}

/** The hero result: large media + full identity + stat strip + price + CTA. */
export function ExactMatchCard({ card, onOpen, onAddToCart }: ExactMatchCardProps) {
  return (
    <Surface radius="xl" withBorder padding="lg" className={classes.card}>
      <button
        type="button"
        className={classes.media}
        onClick={() => onOpen(card)}
        aria-label={card.title}
      >
        {/* Never blank: own image -> category image (by GA id, else part name) -> box icon. */}
        <PartThumb
          src={card.image}
          genericArticleId={card.genericArticleId}
          partName={card.partTypeLabel || card.title}
          variant="card"
          iconSize="lg"
          radius="lg"
          className={classes.mediaThumb}
        />
      </button>

      <div className={classes.info}>
        <div className={classes.pills}>
          <Tag label={text.pills.suggest} tone="info" />
          <Tag label={text.pills.exact} tone="success" />
          <Tag label={card.conditionLabel} tone="warning" />
          {!card.inStock && <Tag label={text.quoteOnRequest} tone="info" />}
        </div>

        <button type="button" className={classes.titleBtn} onClick={() => onOpen(card)}>
          <h2 className={classes.title}>{card.title}</h2>
        </button>
        {card.brand && <p className={classes.brand}>{card.brand}</p>}

        <p className={classes.meta}>
          <span className={classes.metaLabel}>{text.partNumberLabel}</span>{' '}
          <strong>{card.partNumber}</strong>
          <span className={classes.metaDivider} aria-hidden="true" />
          <span className={classes.metaLabel}>{text.typeLabel}</span>{' '}
          <strong>{card.conditionLabel}</strong>
        </p>

        {card.fitmentSummary && <p className={classes.fitment}>{card.fitmentSummary}</p>}

        <dl className={classes.stats}>
          <div className={classes.stat}>
            <dt className={classes.statValue}>
              {card.inStock ? 'In stock' : text.availableOnRequest}
            </dt>
            <dd className={classes.statLabel}>{text.availabilityLabel}</dd>
          </div>
          {card.quantityAvailable > 0 && (
            <div className={classes.stat}>
              <dt className={classes.statValue}>{card.quantityAvailable}</dt>
              <dd className={classes.statLabel}>Units available</dd>
            </div>
          )}
        </dl>

        {card.priceDisplay ? (
          <p className={classes.price}>
            {card.priceDisplay}
            {card.compareAtPrice != null && (
              <del className={classes.compareAt}>{card.compareAtPrice.toFixed(2)}</del>
            )}
          </p>
        ) : (
          <p className={classes.priceOnRequest}>{text.priceOnRequest}</p>
        )}

        {/* OOS parts stay addable — they flow into the cart's Request-a-Quote path. */}
        <Button
          fullWidth
          variant={card.inStock ? 'primary' : 'secondary'}
          leftIcon="cart"
          onClick={() => onAddToCart(card)}
        >
          {text.addToCart}
        </Button>
      </div>
    </Surface>
  );
}
