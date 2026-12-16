import type { Size } from '@/types/ui';
import classes from './Surface.module.scss';

export interface SurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Internal padding. Defaults to md. */
  padding?: Size | 'none';
  /** Corner radius. Defaults to lg. */
  radius?: 'base' | 'lg' | 'xl';
  /** Apply the elevation shadow. */
  shadow?: boolean;
  /** Draw a 1px outline-variant border. */
  withBorder?: boolean;
  children?: React.ReactNode;
}

const paddingClass: Record<Size | 'none', string> = {
  none: classes.pNone,
  sm: classes.pSm,
  md: classes.pMd,
  lg: classes.pLg,
};

const radiusClass: Record<'base' | 'lg' | 'xl', string> = {
  base: classes.rBase,
  lg: classes.rLg,
  xl: classes.rXl,
};

/**
 * Generic surface container — the building block for cards, panels and sections.
 * Composes padding/radius/shadow/border from tokens; holds no domain logic.
 */
export function Surface({
  padding = 'md',
  radius = 'lg',
  shadow = false,
  withBorder = false,
  className,
  children,
  ...rest
}: SurfaceProps) {
  const composed = [
    classes.root,
    paddingClass[padding],
    radiusClass[radius],
    shadow ? classes.shadow : '',
    withBorder ? classes.border : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={composed} {...rest}>
      {children}
    </div>
  );
}
