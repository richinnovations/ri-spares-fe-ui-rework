'use client';

// Trust badge for a garage vehicle — renders the server-stamped verification
// status. PENDING/UNVERIFIED expose a "Verify now" retry (re-runs server-side
// validation; the badge can never be upgraded client-side).

import { Button, Icon, type IconName } from '@/components/ui';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import type { VehicleVerificationStatus } from '../../types/garage.types';
import styles from './VerificationBadge.module.scss';

const text = UI_TEXT.account.garage.verification;

const BADGE: Record<VehicleVerificationStatus, { icon: IconName; className: string }> = {
  VIN_VERIFIED: { icon: 'checkCircle', className: styles.verified },
  CATALOG_MATCHED: { icon: 'check', className: styles.matched },
  MISMATCH: { icon: 'warning', className: styles.mismatch },
  UNVERIFIED: { icon: 'info', className: styles.unverified },
  PENDING: { icon: 'sync', className: styles.pending },
};

export interface VerificationBadgeProps {
  status: VehicleVerificationStatus;
  onVerifyNow?: () => void;
  verifying?: boolean;
}

export default function VerificationBadge({
  status,
  onVerifyNow,
  verifying = false,
}: VerificationBadgeProps) {
  const badge = BADGE[status];
  const retryable = status === 'PENDING' || status === 'UNVERIFIED';

  return (
    <span className={styles.root}>
      <span className={`${styles.badge} ${badge.className}`}>
        <Icon name={badge.icon} size="sm" />
        {text[status]}
      </span>
      {retryable && onVerifyNow && (
        <Button variant="ghost" className={styles.verifyNow} onClick={onVerifyNow} loading={verifying}>
          {text.verifyNowCta}
        </Button>
      )}
    </span>
  );
}
