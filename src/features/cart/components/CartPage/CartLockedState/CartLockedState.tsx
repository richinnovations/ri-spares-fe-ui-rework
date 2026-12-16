import { Button, Icon } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import styles from './CartLockedState.module.scss';

const text = UI_TEXT.cart.locked;

export interface CartLockedStateProps {
  onGoHome: () => void;
  onLogIn: () => void;
}

/** Guest view of /cart — the cart requires a customer session. */
export function CartLockedState({ onGoHome, onLogIn }: CartLockedStateProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <span className={styles.iconCircle}>
          <Icon name="lock" size="lg" />
        </span>
        <h1 className={styles.title}>{text.title}</h1>
        <p className={styles.body}>{text.body}</p>
        <div className={styles.actions}>
          <Button variant="secondary" fullWidth onClick={onGoHome}>
            {text.goHome}
          </Button>
          <Button variant="primary" fullWidth onClick={onLogIn}>
            {text.logIn}
          </Button>
        </div>
      </div>
    </div>
  );
}
