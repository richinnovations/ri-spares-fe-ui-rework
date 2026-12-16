import type { ChipVariant } from '@/types/ui';
import { Icon, type IconName } from '../Icon';
import classes from './Chip.module.scss';

export interface ChipProps {
  label: string;
  /** filled = larger selectable pill (40h); regular = compact label (26h). */
  variant?: ChipVariant;
  /** Selected/active state. */
  active?: boolean;
  leftIcon?: IconName;
  onClick?: () => void;
  className?: string;
}

const variantClass: Record<ChipVariant, string> = {
  filled: classes.filled,
  regular: classes.regular,
};

/** Interactive, selectable chip (filters, categories). For static labels use `Tag`. */
export function Chip({ label, variant = 'filled', active = false, leftIcon, onClick, className }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`${classes.root} ${variantClass[variant]} ${active ? classes.active : ''} ${className ?? ''}`.trim()}
    >
      {leftIcon && <Icon name={leftIcon} size="sm" />}
      {label}
    </button>
  );
}
