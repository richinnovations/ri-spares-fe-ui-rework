import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { Size } from '@/types/ui';
import { icons, type IconName } from './icons';
import classes from './Icon.module.scss';

export interface IconProps {
  /** Semantic icon name from the registry (see icons.ts). */
  name: IconName;
  /** sm = 14px, md = 16px, lg = 24px. Defaults to md. */
  size?: Size;
  /** Spin animation (e.g. loading/sync). */
  spin?: boolean;
  /** Accessible label; when omitted the icon is decorative. */
  title?: string;
  className?: string;
}

const sizeClass: Record<Size, string> = {
  sm: classes.sm,
  md: classes.md,
  lg: classes.lg,
};

/**
 * Single wrapper around FontAwesome. Colour is inherited (currentColor) so callers
 * set it on the parent or via a token-driven className — never an inline style.
 */
export function Icon({ name, size = 'md', spin = false, title, className }: IconProps) {
  return (
    <FontAwesomeIcon
      icon={icons[name]}
      spin={spin}
      title={title}
      className={`${classes.root} ${sizeClass[size]} ${className ?? ''}`.trim()}
    />
  );
}
