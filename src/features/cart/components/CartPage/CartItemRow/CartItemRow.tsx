'use client';

import { Button, Icon, Tag } from '@/components/ui';
import { PartThumb } from '@/features/shared/components/PartThumb';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { CartItem } from '@/store/modules/cart/slice';
import { formatPrice, toNum } from '../../../utils/cart.utils';
import styles from './CartItemRow.module.scss';

const text = UI_TEXT.cart.item;

export interface CartItemRowProps {
  item: CartItem;
  outOfStock: boolean;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
}

export function CartItemRow({ item, outOfStock, onUpdateQuantity, onRemove }: CartItemRowProps) {
  const priceNum = toNum(item.unitPrice || item.price);
  const itemTotal = priceNum * item.quantity;

  return (
    <article className={`${styles.row} ${outOfStock ? styles.oos : ''}`.trim()}>
      <div className={styles.product}>
        <div className={styles.imageFrame}>
          {/* Never blank: own image -> category image (matched by part name) -> box icon. */}
          <PartThumb src={item.image} partName={item.title} alt={item.title} size={80} iconSize="md" />
        </div>
        <div className={styles.details}>
          <div className={styles.titleRow}>
            <span className={styles.title}>{item.title}</span>
            {outOfStock && <Tag tone="warning" label={text.oosBadge} />}
          </div>
          <span className={styles.meta}>{text.brandLabel} {item.brand || 'OEM'}</span>
          <span className={styles.meta}>
            {priceNum > 0 ? `${text.priceLabel} ${formatPrice(priceNum)}` : text.priceUnavailable}
          </span>
        </div>
      </div>

      <div className={styles.quantity}>
        {item.quantity > 1 && (
          <Button
            variant="icon"
            className={styles.qtyButton}
            aria-label={text.decrease}
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
          >
            <Icon name="minus" size="sm" />
          </Button>
        )}
        <span className={styles.qtyValue}>{item.quantity}</span>
        <Button
          variant="icon"
          className={styles.qtyButton}
          aria-label={text.increase}
          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
        >
          <Icon name="plus" size="sm" />
        </Button>
      </div>

      <div className={styles.totalActions}>
        <span className={styles.total}>
          {priceNum > 0 ? formatPrice(itemTotal) : '—'}
        </span>
        <div className={styles.actions}>
          {!outOfStock && (
            <Button variant="icon" className={styles.saveButton} aria-label={text.save}>
              <Icon name="bookmarkOutline" size="sm" />
            </Button>
          )}
          <Button
            variant="icon"
            className={styles.removeButton}
            aria-label={text.remove}
            onClick={() => onRemove(item.id)}
          >
            <Icon name="trash" size="sm" />
          </Button>
        </div>
      </div>
    </article>
  );
}
