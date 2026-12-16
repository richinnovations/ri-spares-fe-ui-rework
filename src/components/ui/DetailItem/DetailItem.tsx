import type { ReactNode } from 'react';
import classes from './DetailItem.module.scss';

export interface DetailItemProps {
  label: string;
  value: ReactNode;
  /**
   * row = "Label: value" inline (compact meta).
   * column = label stacked above value (spec tables). Defaults to row.
   */
  direction?: 'row' | 'column';
  className?: string;
}

/** Label/value pair used across detail and specification views. */
export function DetailItem({ label, value, direction = 'row', className }: DetailItemProps) {
  const dirClass = direction === 'column' ? classes.column : classes.row;
  return (
    <div className={`${classes.root} ${dirClass} ${className ?? ''}`.trim()}>
      <span className={classes.label}>{label}</span>
      <span className={classes.value}>{value}</span>
    </div>
  );
}
