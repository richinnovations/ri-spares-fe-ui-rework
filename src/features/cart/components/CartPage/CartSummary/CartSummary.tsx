'use client';

import { Alert, Button, GearLoader } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { formatPrice } from '../../../utils/cart.utils';
import styles from './CartSummary.module.scss';

const text = UI_TEXT.cart.summary;

export interface CartSummaryProps {
  subtotal: number;
  deliveryFee: number;
  total: number;
  inStockCount: number;
  totalCount: number;
  allOutOfStock: boolean;
  quoteLoading: boolean;
  onCheckout: () => void;
  onRequestQuote: () => void;
}

export function CartSummary({
  subtotal,
  deliveryFee,
  total,
  inStockCount,
  totalCount,
  allOutOfStock,
  quoteLoading,
  onCheckout,
  onRequestQuote,
}: CartSummaryProps) {
  return (
    <aside className={styles.panel} aria-label={text.title}>
      <h2 className={styles.title}>{text.title}</h2>

      <dl className={styles.lines}>
        <div className={styles.line}>
          <dt>{text.subtotal}</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        <div className={styles.line}>
          <dt>{text.deliveryFee}</dt>
          <dd>{formatPrice(deliveryFee)}</dd>
        </div>
        <div className={`${styles.line} ${styles.totalLine}`}>
          <dt>{text.total}</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>

      {allOutOfStock && (
        <Alert tone="warning" className={styles.alert}>
          {UI_TEXT.cart.oos.allOosWarning}
        </Alert>
      )}

      <Button variant="primary" fullWidth disabled={inStockCount === 0} onClick={onCheckout}>
        {text.checkout}
        {inStockCount > 0 &&
          ` (${inStockCount} ${inStockCount > 1 ? text.items : text.item})`}
      </Button>

      <div className={styles.divider}>
        <span>{text.or}</span>
      </div>

      <Button
        variant="secondary"
        fullWidth
        leftIcon="fileInvoice"
        disabled={totalCount === 0 || quoteLoading}
        onClick={onRequestQuote}
      >
        {quoteLoading ? <GearLoader size="sm" decorative /> : text.requestQuote}
      </Button>
    </aside>
  );
}
