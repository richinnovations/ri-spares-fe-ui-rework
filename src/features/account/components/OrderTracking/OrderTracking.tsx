'use client';

// Track-order tab. Content is a static demo (no tracking API yet) — the mock
// behavior is preserved: submitting shows the sample tracking view.

import { useState } from 'react';
import { Button, Icon, TextInput, type IconName } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import styles from './OrderTracking.module.scss';

const text = UI_TEXT.account.tracking;

interface TrackedOrder {
  id: string;
}

const STEP_ICONS: IconName[] = ['fileInvoice', 'box', 'truck', 'check'];
const ACTIVE_STEPS = 2; // demo: Order Placed + Packaging done

const ACTIVITY_ICONS: Record<string, IconName> = {
  success: 'check',
  info: 'truck',
};

export default function OrderTracking() {
  const [trackedOrder, setTrackedOrder] = useState<TrackedOrder | null>(null);

  if (trackedOrder) {
    return (
      <div className={styles.root}>
        <div className={styles.summaryBanner}>
          <div>
            <p className={styles.orderNumber}>{text.mock.orderNumber}</p>
            <p className={styles.orderMeta}>{text.mock.meta}</p>
          </div>
          <p className={styles.orderTotal}>{text.mock.total}</p>
        </div>

        <p className={styles.expected}>
          {text.expectedPrefix} <strong>{text.mock.expectedAt}</strong>
        </p>

        <ol className={styles.stepper}>
          {text.mock.steps.map((step, index) => {
            const active = index < ACTIVE_STEPS;
            return (
              <li key={step} className={`${styles.step} ${active ? styles.stepActive : ''}`.trim()}>
                <span className={styles.stepDot}>{active && <Icon name="check" size="sm" />}</span>
                <span className={styles.stepIcon}>
                  <Icon name={STEP_ICONS[index] ?? 'box'} />
                </span>
                <span className={styles.stepLabel}>{step}</span>
              </li>
            );
          })}
        </ol>

        <h3 className={styles.activityTitle}>{text.activityTitle}</h3>
        <ul className={styles.activity}>
          {text.mock.activity.map((entry) => (
            <li key={entry.time + entry.text} className={styles.activityRow}>
              <span
                className={`${styles.activityIcon} ${
                  entry.tone === 'success' ? styles.activitySuccess : styles.activityInfo
                }`}
              >
                <Icon name={ACTIVITY_ICONS[entry.tone] ?? 'info'} size="sm" />
              </span>
              <div>
                <p className={styles.activityText}>{entry.text}</p>
                <p className={styles.activityTime}>{entry.time}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className={styles.backRow}>
          <Button variant="secondary" onClick={() => setTrackedOrder(null)}>
            {text.backCta}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <h2 className={styles.title}>{text.title}</h2>
      <p className={styles.subtitle}>{text.subtitle}</p>

      <div className={styles.searchCard}>
        <div className={styles.promptBanner}>{text.promptTitle}</div>
        <TextInput
          label={text.inputLabel}
          placeholder={text.inputPlaceholder}
        />
        <Button
          variant="primary"
          fullWidth
          onClick={() => setTrackedOrder({ id: text.mock.orderNumber })}
        >
          {text.viewCta}
        </Button>
      </div>
    </div>
  );
}
