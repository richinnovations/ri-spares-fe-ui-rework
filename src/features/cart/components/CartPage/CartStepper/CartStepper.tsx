import { UI_TEXT } from '@/features/shared/config/textConstants';
import styles from './CartStepper.module.scss';

/** Static checkout progress strip — Cart is always the active step on this page. */
export function CartStepper() {
  return (
    <ol className={styles.root} aria-label="Checkout progress">
      {UI_TEXT.cart.steps.map((step, index) => (
        <li key={step} className={styles.step}>
          <span
            className={`${styles.pill} ${index === 0 ? styles.active : ''}`.trim()}
            aria-current={index === 0 ? 'step' : undefined}
          >
            {step}
          </span>
          {index < UI_TEXT.cart.steps.length - 1 && <span className={styles.connector} aria-hidden />}
        </li>
      ))}
    </ol>
  );
}
