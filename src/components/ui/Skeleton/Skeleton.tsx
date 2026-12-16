import classes from './Skeleton.module.scss';

export interface SkeletonProps {
  /** Shape preset: text row, rectangular block, or circle. */
  variant?: 'text' | 'rect' | 'circle';
  /** Explicit width — number = px, string passed through (e.g. '60%'). */
  width?: number | string;
  /** Explicit height — number = px, string passed through. */
  height?: number | string;
  className?: string;
}

const toSize = (value: number | string | undefined): string | undefined =>
  typeof value === 'number' ? `${value}px` : value;

/**
 * Loading placeholder block with the design-system pulse. Like `Thumb`, dimensions are the
 * one prop-driven style exception: width/height come from props, everything else from SCSS.
 */
export function Skeleton({ variant = 'rect', width, height, className }: SkeletonProps) {
  const rootClass = [classes.root, classes[variant], className ?? ''].filter(Boolean).join(' ');
  return (
    <span
      className={rootClass}
      style={{ width: toSize(width), height: toSize(height) }}
      aria-hidden="true"
    />
  );
}
