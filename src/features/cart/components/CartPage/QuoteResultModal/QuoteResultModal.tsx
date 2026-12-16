'use client';

import { Modal } from '@mantine/core';
import { Button, Icon } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import styles from './QuoteResultModal.module.scss';

const text = UI_TEXT.cart.quoteModal;

export interface QuoteResultModalProps {
  opened: boolean;
  success: boolean;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}

export function QuoteResultModal({ opened, success, error, onClose, onRetry }: QuoteResultModalProps) {
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      centered
      size="sm"
      withCloseButton={false}
      classNames={{ content: styles.content, body: styles.body }}
    >
      <div className={styles.stack}>
        {success ? (
          <>
            <span className={`${styles.iconCircle} ${styles.successIcon}`}>
              <Icon name="checkCircle" size="lg" />
            </span>
            <h2 className={`${styles.title} ${styles.successTitle}`}>{text.successTitle}</h2>
            <p className={styles.text}>{text.successBody}</p>
            <p className={styles.hintRow}>
              <Icon name="envelope" size="sm" />
              <span>{text.inboxHint}</span>
            </p>
            <Button variant="primary" fullWidth onClick={onClose}>
              {text.gotIt}
            </Button>
          </>
        ) : (
          <>
            <span className={`${styles.iconCircle} ${styles.errorIcon}`}>
              <Icon name="fileInvoice" size="lg" />
            </span>
            <h2 className={`${styles.title} ${styles.errorTitle}`}>{text.failTitle}</h2>
            <p className={styles.text}>{error || text.failFallback}</p>
            <div className={styles.actions}>
              <Button variant="secondary" fullWidth onClick={onClose}>
                {text.close}
              </Button>
              <Button variant="primary" fullWidth onClick={onRetry}>
                {text.retry}
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
