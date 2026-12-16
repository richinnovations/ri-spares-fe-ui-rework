'use client';

import { Modal } from '@mantine/core';
import { Button, Icon } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { StockConfirmState } from '../../../types/cart.types';
import styles from './StockExceedModal.module.scss';

const text = UI_TEXT.cart.stockModal;

export interface StockExceedModalProps {
  state: StockConfirmState;
  onAccept: () => void;
  onCancel: () => void;
}

export function StockExceedModal({ state, onAccept, onCancel }: StockExceedModalProps) {
  const unitWord = state.requestedQty > 1 ? text.units : text.unit;
  const availabilityWord = state.availableQty === 1 ? text.isAvailable : text.areAvailable;

  return (
    <Modal
      opened={state.open}
      onClose={onCancel}
      centered
      size="sm"
      withCloseButton={false}
      classNames={{ content: styles.content, body: styles.body }}
    >
      <div className={styles.stack}>
        <span className={styles.iconCircle}>
          <Icon name="warning" size="lg" />
        </span>
        <h2 className={styles.title}>{text.title}</h2>
        <p className={styles.text}>
          {text.requestedPrefix} <strong>{state.requestedQty}</strong> {unitWord}, {text.butOnly}{' '}
          <strong>{state.availableQty}</strong> {availabilityWord}
        </p>
        <p className={styles.hint}>
          {text.acceptHint} <strong>{state.availableQty}</strong> {text.inYourCart}
        </p>
        <div className={styles.actions}>
          <Button variant="secondary" fullWidth onClick={onCancel}>
            {text.cancel}
          </Button>
          <Button variant="primary" fullWidth onClick={onAccept}>
            {text.accept}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
