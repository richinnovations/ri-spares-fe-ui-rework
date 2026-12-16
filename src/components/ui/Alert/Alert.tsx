import type { ReactNode } from 'react';
import { Icon, type IconName } from '../Icon';
import classes from './Alert.module.scss';

export type AlertTone = 'error' | 'success' | 'info' | 'warning';

export interface AlertProps {
  /** Semantic tone — drives colors and the leading icon. */
  tone: AlertTone;
  children: ReactNode;
  className?: string;
}

const toneClass: Record<AlertTone, string> = {
  error: classes.error,
  success: classes.success,
  info: classes.info,
  warning: classes.warning,
};

const toneIcon: Record<AlertTone, IconName> = {
  error: 'warning',
  success: 'checkCircle',
  info: 'info',
  warning: 'warning',
};

/**
 * Inline status banner for forms and panels. Announces via role="alert".
 * Colors come from the shared status tokens (consistent across modules).
 */
export function Alert({ tone, children, className }: AlertProps) {
  return (
    <div role="alert" className={`${classes.root} ${toneClass[tone]} ${className ?? ''}`.trim()}>
      <Icon name={toneIcon[tone]} size="sm" className={classes.icon} />
      <div className={classes.body}>{children}</div>
    </div>
  );
}
