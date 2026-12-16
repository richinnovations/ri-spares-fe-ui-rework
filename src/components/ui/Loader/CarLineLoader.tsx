import type { Size } from '@/types/ui';
import type { LoaderProps } from './GearLoader';
import classes from './Loader.module.scss';

const sizeClass: Record<Size, string> = {
  sm: classes.carSm,
  md: classes.carMd,
  lg: classes.carLg,
};

/**
 * Indeterminate line loader: a car drives across the full width of its
 * container, pulling a fading primary trail along the track. Use it where a
 * horizontal progress bar would sit (page sections, result panels).
 */
export function CarLineLoader({
  size = 'md',
  label = 'Loading',
  decorative = false,
  className,
}: LoaderProps) {
  return (
    <span
      className={`${classes.carRoot} ${sizeClass[size]} ${className ?? ''}`.trim()}
      {...(decorative ? { 'aria-hidden': true } : { role: 'status', 'aria-label': label })}
    >
      <span className={classes.carTrack} />
      <span className={classes.carRunner}>
        <span className={classes.carTrail} />
        <svg viewBox="0 0 48 17" className={classes.carSvg} aria-hidden="true" focusable="false">
          {/* Body */}
          <path
            d="M3 13 Q2 13 2 11.5 L2 10 Q2 8 5 7.5 L13 6.5 L17.5 2.8 Q18.6 1.8 20.4 1.8 L29.5 1.8 Q31.4 1.8 32.7 3.1 L36.2 6.6 L43.4 8 Q46 8.6 46 11 L46 11.8 Q46 13 44.6 13 Z"
            fill="currentColor"
          />
          {/* Windows */}
          <path d="M19.6 3.5 L23.4 3.5 L23.4 6.4 L16.6 6.4 Z" className={classes.carGlass} />
          <path d="M25 3.5 L29.3 3.5 Q30.3 3.5 31 4.2 L33.2 6.4 L25 6.4 Z" className={classes.carGlass} />
          {/* Wheels */}
          <g className={classes.carWheel}>
            <circle cx="12.5" cy="13" r="3.4" fill="currentColor" />
            <circle cx="12.5" cy="13" r="1.3" className={classes.carHub} />
            <rect x="12.1" y="10.4" width="0.8" height="2" rx="0.4" className={classes.carHub} />
          </g>
          <g className={classes.carWheel}>
            <circle cx="36" cy="13" r="3.4" fill="currentColor" />
            <circle cx="36" cy="13" r="1.3" className={classes.carHub} />
            <rect x="35.6" y="10.4" width="0.8" height="2" rx="0.4" className={classes.carHub} />
          </g>
        </svg>
      </span>
    </span>
  );
}
