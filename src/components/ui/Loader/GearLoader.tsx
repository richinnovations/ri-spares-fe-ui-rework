import type { Size } from '@/types/ui';
import { GearMesh } from './GearGlyph';
import classes from './Loader.module.scss';

export interface LoaderProps {
  /** sm = 20px, md = 32px, lg = 48px wide. Defaults to md. */
  size?: Size;
  /** Announced to screen readers. Defaults to "Loading". */
  label?: string;
  /** Purely visual (inside another labelled element) — hides it from AT. */
  decorative?: boolean;
  className?: string;
}

const sizeClass: Record<Size, string> = {
  sm: classes.gearSm,
  md: classes.gearMd,
  lg: classes.gearLg,
};

/**
 * Meshing-gears spinner. Two counter-rotating gears whose speeds match their
 * tooth ratio (10:8), so the mesh reads as mechanically real. Colour is
 * inherited (currentColor); the smaller gear is toned down via opacity.
 */
export function GearLoader({ size = 'md', label = 'Loading', decorative = false, className }: LoaderProps) {
  return (
    <span
      className={`${classes.root} ${sizeClass[size]} ${className ?? ''}`.trim()}
      {...(decorative ? { 'aria-hidden': true } : { role: 'status', 'aria-label': label })}
    >
      <svg viewBox="0 0 48 44" className={classes.svg} aria-hidden="true" focusable="false">
        <GearMesh />
      </svg>
    </span>
  );
}
