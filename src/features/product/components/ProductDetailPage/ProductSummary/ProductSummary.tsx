'use client';

import { Button, DetailItem, Icon, Tag } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { NormalizedProduct } from '../../../types/product.types';
import { formatPrice } from '../../../utils/product.utils';
import styles from './ProductSummary.module.scss';

export interface ProductSummaryProps {
  product: NormalizedProduct;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onAddToCart: () => void;
}

export function ProductSummary({ product, isFavorite, onToggleFavorite, onAddToCart }: ProductSummaryProps) {
  const text = UI_TEXT.productDetails;

  const stats = [
    {
      label: text.stats.availability,
      value: product.inStock ? text.stats.inStock : text.stats.onRequest,
    },
    { label: text.stats.moq, value: text.stats.moqValue },
    { label: text.stats.warranty, value: text.stats.warrantyValue },
    { label: text.stats.delivery, value: text.stats.deliveryValue },
  ];

  return (
    <div className={styles.root}>
      <div className={styles.chips}>
        <Tag tone="info" label={text.chips.suggest} />
        {product.partType && <Tag tone="warning" label={product.partType} />}
      </div>

      <div className={styles.heading}>
        {product.brandName && <p className={styles.brand}>{product.brandName}</p>}
        <h1 className={styles.title}>{product.title}</h1>
      </div>

      <div className={styles.meta}>
        <DetailItem label={text.labels.partNumber} value={product.partNo} className={styles.metaItem} />
        {product.partType && (
          <DetailItem label={text.labels.type} value={product.partType} className={styles.metaItem} />
        )}
        {product.brandName && (
          <DetailItem label={text.labels.brand} value={product.brandName} className={styles.metaItem} />
        )}
      </div>

      {(product.description || product.fitLabels.length > 0) && (
        <p className={styles.description}>
          {product.description || `Compatible with ${product.fitLabels.slice(0, 8).join(', ')}.`}
        </p>
      )}

      {product.kit && (
        <div className={styles.kitBanner}>
          <span>
            {text.kit.prefix} {product.kit.name}.{' '}
            {product.kit.url ? (
              <a href={product.kit.url} className={styles.kitLink}>
                {text.kit.linkLabel}
              </a>
            ) : (
              <span className={styles.kitLink}>{text.kit.linkLabel}</span>
            )}
          </span>
        </div>
      )}

      <dl className={styles.stats}>
        {stats.map((stat) => (
          <div key={stat.label} className={styles.stat}>
            <dt className={styles.statLabel}>{stat.label}</dt>
            <dd className={styles.statValue}>{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.priceRow}>
        <span className={styles.price}>{product.price || text.price.onRequest}</span>
        {product.compareAtPrice != null && (
          <del className={styles.compareAt}>{formatPrice(product.compareAtPrice)}</del>
        )}
        {product.offerLabel && <span className={styles.offer}>{product.offerLabel}</span>}
      </div>

      <div className={styles.actions}>
        <Button
          variant="icon"
          className={styles.favorite}
          onClick={onToggleFavorite}
          aria-label={text.actions.favorite}
          aria-pressed={isFavorite}
        >
          <Icon name={isFavorite ? 'heart' : 'heartOutline'} size="lg" />
        </Button>
        <Button
          variant={product.inStock ? 'primary' : 'secondary'}
          fullWidth
          leftIcon="cart"
          className={styles.cta}
          onClick={onAddToCart}
        >
          {product.inStock ? text.actions.addToCart : text.actions.requestQuote}
        </Button>
      </div>
    </div>
  );
}
