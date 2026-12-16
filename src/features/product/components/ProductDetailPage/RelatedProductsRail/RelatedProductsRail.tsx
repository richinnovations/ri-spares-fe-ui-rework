'use client';

import { GearLoader } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { ListingCard } from '@/features/search/types/listing.types';
import { RelatedProductCard } from './RelatedProductCard';
import styles from './RelatedProductsRail.module.scss';

export interface RelatedProductsRailProps {
  items: ListingCard[];
  loading: boolean;
  onOpen: (card: ListingCard) => void;
  onAddToCart: (card: ListingCard) => void;
}

export function RelatedProductsRail({ items, loading, onOpen, onAddToCart }: RelatedProductsRailProps) {
  if (!loading && items.length === 0) return null;

  return (
    <section className={styles.section} aria-label={UI_TEXT.productDetails.related.title}>
      <h2 className={styles.title}>{UI_TEXT.productDetails.related.title}</h2>
      {loading ? (
        <div className={styles.loading}>
          <GearLoader size="md" />
        </div>
      ) : (
        <div className={styles.rail}>
          {items.map((card) => (
            <RelatedProductCard key={card.id} card={card} onOpen={onOpen} onAddToCart={onAddToCart} />
          ))}
        </div>
      )}
    </section>
  );
}
